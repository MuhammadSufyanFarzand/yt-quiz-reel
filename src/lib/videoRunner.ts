import {
  playCountdownTickSfx,
  playOptionPopSfx,
  playRevealChimeSfx,
  playTransitionSwooshSfx,
} from './audioEngine';
import {
  getCanvasDimensions,
  loadImageCached,
  loadVideoCached,
  pauseAllCachedVideos,
  playSlideVideos,
  renderQuizFrame,
} from './canvasRenderer';
import { ProjectSettings, QuizSlide, RenderFrameState } from '../types/quiz';

export interface PlaybackProgressEvent {
  stage: 'preparing' | 'playing' | 'encoding' | 'done';
  slideIndex: number;
  totalSlides: number;
  label: string;
}

export interface RunSequenceOptions {
  canvas: HTMLCanvasElement;
  slides: QuizSlide[];
  settings: ProjectSettings;
  mode: 'preview' | 'export';
  signal: AbortSignal;
  onProgress?: (event: PlaybackProgressEvent) => void;
  onActiveSlideChange?: (slideIndex: number) => void;
}

function sleep(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new DOMException('Aborted', 'AbortError'));
      return;
    }
    const timer = window.setTimeout(() => {
      signal.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      window.clearTimeout(timer);
      reject(new DOMException('Aborted', 'AbortError'));
    };
    signal.addEventListener('abort', onAbort, { once: true });
  });
}

function chooseMimeType(preferMp4: boolean): string {
  const mp4Candidates = [
    'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
    'video/mp4;codecs=avc1',
    'video/mp4',
  ];
  const webmCandidates = [
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm;codecs=vp9',
    'video/webm;codecs=vp8',
    'video/webm',
  ];
  const candidates = preferMp4
    ? [...mp4Candidates, ...webmCandidates]
    : [...webmCandidates, ...mp4Candidates];

  for (const type of candidates) {
    if (
      typeof MediaRecorder !== 'undefined' &&
      MediaRecorder.isTypeSupported(type)
    ) {
      return type;
    }
  }
  return '';
}

function createSafeMediaRecorder(
  stream: MediaStream,
  preferredMime: string,
): { recorder: MediaRecorder; mimeType: string } {
  if (typeof MediaRecorder === 'undefined') {
    throw new Error('Video recording is not supported in this browser.');
  }

  const attempts: MediaRecorderOptions[] = [];
  if (preferredMime) {
    attempts.push({
      mimeType: preferredMime,
      videoBitsPerSecond: 5_000_000,
    });
    attempts.push({ mimeType: preferredMime });
  }
  attempts.push({});

  let lastError: unknown;
  for (const opts of attempts) {
    try {
      const recorder = new MediaRecorder(stream, opts);
      return {
        recorder,
        mimeType: recorder.mimeType || preferredMime || 'video/webm',
      };
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError instanceof Error
    ? lastError
    : new Error('Unable to initialize video recorder.');
}

export async function runQuizSequence({
  canvas,
  slides,
  settings,
  mode,
  signal,
  onProgress,
  onActiveSlideChange,
}: RunSequenceOptions): Promise<Blob | null> {
  if (slides.length === 0) {
    throw new Error('Add at least one quiz slide before playing or exporting.');
  }

  // Ensure crisp canvas resolution
  const { width, height } = getCanvasDimensions(settings.aspectRatio);
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize 2D video rendering context.');
  }

  // 1. Preload all option images and muted video clips so frames never pop in late
  onProgress?.({
    stage: 'preparing',
    slideIndex: 0,
    totalSlides: slides.length,
    label: 'Loading option media...',
  });
  const imageUrls: string[] = [];
  const videoUrls: string[] = [];
  for (const slide of slides) {
    for (const opt of slide.options) {
      if (opt.imageUrl) imageUrls.push(opt.imageUrl);
      if (opt.videoUrl) videoUrls.push(opt.videoUrl);
    }
  }
  await Promise.all([
    ...imageUrls.map((url) => loadImageCached(url)),
    ...videoUrls.map((url) => loadVideoCached(url)),
  ]);

  if (signal.aborted) {
    throw new DOMException('Aborted', 'AbortError');
  }

  // 2. Setup AudioContext (for SFX) and optional MediaRecorder for video export
  const AudioCtxCtor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtxCtor) {
    throw new Error('Web Audio API is not supported in this browser.');
  }

  const audioCtx = new AudioCtxCtor();
  try {
    if (audioCtx.state === 'suspended') {
      await audioCtx.resume();
    }
  } catch {
    // Continue even if autoplay policy keeps audio suspended
  }

  const masterGain = audioCtx.createGain();
  masterGain.gain.value = 1.0;

  const frameState: RenderFrameState = {
    slide: slides[0],
    slideIndex: 0,
    totalSlides: slides.length,
    phase: 'statement',
    phaseProgress: 0,
    activeOptionIndex: -1,
    revealedOptionCount: -1,
    countdownRemaining: slides[0].countdownSeconds,
    countdownTotal: slides[0].countdownSeconds,
    revealElapsed: 0,
    clock: 0,
    fadeAlpha: 0,
  };

  // Paint initial frame before starting captureStream so frame 0 is valid
  renderQuizFrame(ctx, frameState, settings);

  let mediaRecorder: MediaRecorder | null = null;
  let keepAliveNode: ConstantSourceNode | null = null;
  const recordedChunks: Blob[] = [];
  let recordingStoppedPromise: Promise<Blob> | null = null;
  let videoStream: MediaStream | null = null;

  if (mode === 'export') {
    if (typeof canvas.captureStream !== 'function') {
      throw new Error('Canvas video capture is not supported in this browser.');
    }

    const audioDest = audioCtx.createMediaStreamDestination();
    masterGain.connect(audioDest);

    // Feed continuous silent PCM frames so MediaRecorder keeps an unbroken audio clock
    if (typeof audioCtx.createConstantSource === 'function') {
      keepAliveNode = audioCtx.createConstantSource();
      keepAliveNode.offset.value = 0;
      keepAliveNode.connect(masterGain);
      keepAliveNode.start();
    }

    videoStream = canvas.captureStream(30);
    const tracks: MediaStreamTrack[] = [...videoStream.getVideoTracks()];
    if (settings.soundEffects) {
      tracks.push(...audioDest.stream.getAudioTracks());
    }
    const combinedStream = new MediaStream(tracks);

    const preferredMime = chooseMimeType(settings.exportFormat !== 'webm');
    const { recorder, mimeType } = createSafeMediaRecorder(
      combinedStream,
      preferredMime,
    );
    mediaRecorder = recorder;

    mediaRecorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) {
        recordedChunks.push(ev.data);
      }
    };

    recordingStoppedPromise = new Promise<Blob>((resolve, reject) => {
      if (!mediaRecorder) {
        reject(new Error('Recorder unavailable'));
        return;
      }
      mediaRecorder.onstop = () => {
        resolve(new Blob(recordedChunks, { type: mimeType }));
      };
      mediaRecorder.onerror = () => {
        reject(new Error('Video recording encountered an encoding error.'));
      };
    });

    mediaRecorder.start(250);
  } else {
    masterGain.connect(audioCtx.destination);
  }

  let rafId = 0;
  let running = true;
  const startTime = performance.now();

  const renderLoop = (now: number) => {
    if (!running) return;
    frameState.clock = (now - startTime) / 1000;
    renderQuizFrame(ctx, frameState, settings);
    rafId = window.requestAnimationFrame(renderLoop);
  };
  rafId = window.requestAnimationFrame(renderLoop);

  const defaultStatementSec = Number(settings.statementDuration) || 4;
  const defaultOptionSec = Number(settings.optionDuration) || 2;
  const defaultRevealSec = Number(settings.revealDuration) || 2;

  try {
    for (let sIdx = 0; sIdx < slides.length; sIdx++) {
      if (signal.aborted) throw new DOMException('Aborted', 'AbortError');

      const slide = slides[sIdx];
      onActiveSlideChange?.(sIdx);

      const statementMs = Math.max(
        500,
        Math.round((Number(slide.statementSeconds) || defaultStatementSec) * 1000),
      );
      const revealMs = Math.max(
        500,
        Math.round((Number(slide.revealSeconds) || defaultRevealSec) * 1000),
      );

      // Start muted looping 1:1 videos for this slide (pauses other slides)
      void playSlideVideos(slide.options, true);

      // Reset frame state for new slide
      frameState.slide = slide;
      frameState.slideIndex = sIdx;
      frameState.phase = 'statement';
      frameState.phaseProgress = 0;
      frameState.activeOptionIndex = -1;
      frameState.revealedOptionCount = -1;
      frameState.countdownTotal = Math.max(1, Number(slide.countdownSeconds) || 5);
      frameState.countdownRemaining = frameState.countdownTotal;
      frameState.revealElapsed = 0;

      // Smooth fade-in (260ms)
      const fadeInStart = performance.now();
      while (performance.now() - fadeInStart < 260) {
        if (signal.aborted) throw new DOMException('Aborted', 'AbortError');
        frameState.fadeAlpha = Math.min(
          1,
          (performance.now() - fadeInStart) / 260,
        );
        await sleep(16, signal);
      }
      frameState.fadeAlpha = 1;

      // PHASE A: Statement highlight (default 4s)
      onProgress?.({
        stage: 'playing',
        slideIndex: sIdx,
        totalSlides: slides.length,
        label: `Slide ${sIdx + 1} of ${slides.length} · Question (${(statementMs / 1000).toFixed(1).replace(/\.0$/, '')}s)`,
      });
      await sleep(statementMs, signal);

      // PHASE B: Highlight Options A, B, C, D one by one (default 2s each) with pop SFX
      frameState.phase = 'option';
      for (let oIdx = 0; oIdx < slide.options.length; oIdx++) {
        if (signal.aborted) throw new DOMException('Aborted', 'AbortError');
        const opt = slide.options[oIdx];
        const optMs = Math.max(
          400,
          Math.round((Number(opt.durationSeconds) || defaultOptionSec) * 1000),
        );
        frameState.activeOptionIndex = oIdx;
        frameState.revealedOptionCount = oIdx;

        onProgress?.({
          stage: 'playing',
          slideIndex: sIdx,
          totalSlides: slides.length,
          label: `Slide ${sIdx + 1} of ${slides.length} · Option ${opt.key} (${(optMs / 1000).toFixed(1).replace(/\.0$/, '')}s)`,
        });

        if (settings.soundEffects) {
          playOptionPopSfx(audioCtx, masterGain);
        }

        await sleep(optMs, signal);
      }
      frameState.activeOptionIndex = -1;

      // PHASE C: Countdown Timer (default 5 seconds) with tick SFX
      frameState.phase = 'countdown';
      const totalSeconds = Math.max(1, Number(slide.countdownSeconds) || 5);
      frameState.countdownTotal = totalSeconds;
      frameState.countdownRemaining = totalSeconds;

      onProgress?.({
        stage: 'playing',
        slideIndex: sIdx,
        totalSlides: slides.length,
        label: `Slide ${sIdx + 1} of ${slides.length} · Countdown (${totalSeconds}s)`,
      });

      const countdownStart = performance.now();
      let lastWholeSecond = totalSeconds + 1;

      while (true) {
        if (signal.aborted) throw new DOMException('Aborted', 'AbortError');
        const elapsedSec = (performance.now() - countdownStart) / 1000;
        const remaining = Math.max(0, totalSeconds - elapsedSec);
        frameState.countdownRemaining = remaining;
        frameState.phaseProgress = Math.min(1, elapsedSec / totalSeconds);

        const currentWhole = Math.ceil(remaining);
        if (currentWhole < lastWholeSecond && currentWhole > 0) {
          lastWholeSecond = currentWhole;
          if (settings.soundEffects) {
            playCountdownTickSfx(audioCtx, masterGain, currentWhole);
          }
        }

        if (remaining <= 0) {
          break;
        }
        await sleep(16, signal);
      }

      // PHASE D: Correct Answer Reveal with chime SFX & confetti
      frameState.phase = 'reveal';
      frameState.countdownRemaining = 0;
      const revealStart = performance.now();

      onProgress?.({
        stage: 'playing',
        slideIndex: sIdx,
        totalSlides: slides.length,
        label: `Slide ${sIdx + 1} of ${slides.length} · Correct Answer: Option ${slide.correctKey}`,
      });

      if (settings.soundEffects) {
        playRevealChimeSfx(audioCtx, masterGain);
      }

      while (performance.now() - revealStart < revealMs) {
        if (signal.aborted) throw new DOMException('Aborted', 'AbortError');
        frameState.revealElapsed = (performance.now() - revealStart) / 1000;
        await sleep(16, signal);
      }

      // PHASE E: Transition to Next Slide with swoosh SFX
      if (sIdx < slides.length - 1) {
        frameState.phase = 'transition';
        if (settings.soundEffects) {
          playTransitionSwooshSfx(audioCtx, masterGain);
        }
        const fadeOutStart = performance.now();
        while (performance.now() - fadeOutStart < 280) {
          if (signal.aborted) throw new DOMException('Aborted', 'AbortError');
          frameState.fadeAlpha = Math.max(
            0,
            1 - (performance.now() - fadeOutStart) / 280,
          );
          await sleep(16, signal);
        }
        frameState.fadeAlpha = 0;
      } else {
        await sleep(400, signal);
      }
    }

    // Finish recording if exporting
    let outputBlob: Blob | null = null;
    if (mode === 'export' && mediaRecorder && recordingStoppedPromise) {
      onProgress?.({
        stage: 'encoding',
        slideIndex: slides.length - 1,
        totalSlides: slides.length,
        label: 'Finalizing video file...',
      });
      if (mediaRecorder.state !== 'inactive') {
        mediaRecorder.stop();
      }
      outputBlob = await recordingStoppedPromise;
    }

    onProgress?.({
      stage: 'done',
      slideIndex: slides.length - 1,
      totalSlides: slides.length,
      label: mode === 'export' ? 'Video ready!' : 'Playback complete',
    });

    return outputBlob;
  } finally {
    running = false;
    window.cancelAnimationFrame(rafId);
    pauseAllCachedVideos();
    if (keepAliveNode) {
      try {
        keepAliveNode.stop();
        keepAliveNode.disconnect();
      } catch {
        // ignore cleanup error
      }
    }
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      try {
        mediaRecorder.stop();
      } catch {
        // ignore stop errors on abort
      }
    }
    if (videoStream) {
      videoStream.getTracks().forEach((t) => t.stop());
    }
    try {
      await audioCtx.close();
    } catch {
      // ignore close errors
    }
  }
}
