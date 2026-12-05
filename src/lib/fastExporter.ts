import {
  playCountdownTickSfx,
  playOptionPopSfx,
  playRevealChimeSfx,
  playTransitionSwooshSfx,
} from './audioEngine';
import {
  getExportDimensions,
  loadImageCached,
  loadVideoCached,
  pauseAllCachedVideos,
  renderQuizFrame,
  seekSlideVideosForOfflineFrame,
} from './canvasRenderer';
import {
  ExportFormat,
  ExportFps,
  ExportResolution,
  ProjectSettings,
  QuizSlide,
  RenderFrameState,
} from '../types/quiz';

export interface ExportProgressInfo {
  stage: 'preparing' | 'audio' | 'encoding' | 'muxing' | 'done';
  percent: number;
  currentFrame: number;
  totalFrames: number;
  slideIndex: number;
  totalSlides: number;
  speedMultiplier: number;
  elapsedSec: number;
  label: string;
}

export interface FastExportResult {
  blob: Blob;
  format: ExportFormat;
  extension: string;
  mimeType: string;
  width: number;
  height: number;
  fps: ExportFps;
  durationSec: number;
  exportElapsedSec: number;
  sizeBytes: number;
}

interface AudioEvent {
  timeSec: number;
  type: 'optionPop' | 'countdownTick' | 'revealChime' | 'transitionSwoosh';
  secondsLeft?: number;
}

interface SlideTimelineEntry {
  slide: QuizSlide;
  slideIndex: number;
  startSec: number;
  endSec: number;
  fadeInEndSec: number;
  statementEndSec: number;
  optionWindows: Array<{ startSec: number; endSec: number; index: number }>;
  countdownStartSec: number;
  countdownEndSec: number;
  countdownTotal: number;
  revealStartSec: number;
  revealEndSec: number;
  transitionStartSec: number;
  hasTransitionFadeOut: boolean;
  hasOptionVideos: boolean;
}

interface BuiltTimeline {
  entries: SlideTimelineEntry[];
  audioEvents: AudioEvent[];
  totalDurationSec: number;
}

const FADE_IN_SEC = 0.26;
const FADE_OUT_SEC = 0.28;
const FINAL_HOLD_SEC = 0.4;

export function buildQuizTimeline(
  slides: QuizSlide[],
  settings: ProjectSettings,
): BuiltTimeline {
  const defaultStatementSec = Number(settings.statementDuration) || 4;
  const defaultOptionSec = Number(settings.optionDuration) || 2;
  const defaultRevealSec = Number(settings.revealDuration) || 2;

  const entries: SlideTimelineEntry[] = [];
  const audioEvents: AudioEvent[] = [];
  let cursor = 0;

  for (let sIdx = 0; sIdx < slides.length; sIdx++) {
    const slide = slides[sIdx];
    const startSec = cursor;

    const fadeInEndSec = cursor + FADE_IN_SEC;
    cursor = fadeInEndSec;

    const statementSec = Math.max(
      0.5,
      Number(slide.statementSeconds) || defaultStatementSec,
    );
    const statementEndSec = cursor + statementSec;
    cursor = statementEndSec;

    const optionWindows: Array<{
      startSec: number;
      endSec: number;
      index: number;
    }> = [];
    for (let oIdx = 0; oIdx < slide.options.length; oIdx++) {
      const opt = slide.options[oIdx];
      const optSec = Math.max(
        0.4,
        Number(opt.durationSeconds) || defaultOptionSec,
      );
      const oStart = cursor;
      const oEnd = cursor + optSec;
      optionWindows.push({ startSec: oStart, endSec: oEnd, index: oIdx });
      audioEvents.push({ timeSec: oStart, type: 'optionPop' });
      cursor = oEnd;
    }

    const countdownTotal = Math.max(1, Math.round(Number(slide.countdownSeconds) || 5));
    const countdownStartSec = cursor;
    const countdownEndSec = cursor + countdownTotal;
    for (let s = 0; s < countdownTotal; s++) {
      audioEvents.push({
        timeSec: countdownStartSec + s,
        type: 'countdownTick',
        secondsLeft: countdownTotal - s,
      });
    }
    cursor = countdownEndSec;

    const revealSec = Math.max(
      0.5,
      Number(slide.revealSeconds) || defaultRevealSec,
    );
    const revealStartSec = cursor;
    const revealEndSec = cursor + revealSec;
    audioEvents.push({ timeSec: revealStartSec, type: 'revealChime' });
    cursor = revealEndSec;

    const transitionStartSec = cursor;
    const hasTransitionFadeOut = sIdx < slides.length - 1;
    if (hasTransitionFadeOut) {
      audioEvents.push({ timeSec: transitionStartSec, type: 'transitionSwoosh' });
      cursor += FADE_OUT_SEC;
    } else {
      cursor += FINAL_HOLD_SEC;
    }

    const hasOptionVideos = slide.options.some((o) => Boolean(o.videoUrl));

    entries.push({
      slide,
      slideIndex: sIdx,
      startSec,
      endSec: cursor,
      fadeInEndSec,
      statementEndSec,
      optionWindows,
      countdownStartSec,
      countdownEndSec,
      countdownTotal,
      revealStartSec,
      revealEndSec,
      transitionStartSec,
      hasTransitionFadeOut,
      hasOptionVideos,
    });
  }

  return {
    entries,
    audioEvents,
    totalDurationSec: Math.max(0.5, cursor),
  };
}

function evaluateTimelineAt(
  timeline: BuiltTimeline,
  timeSec: number,
  totalSlides: number,
): { entry: SlideTimelineEntry; state: RenderFrameState } {
  const clampedT = Math.max(0, Math.min(timeline.totalDurationSec - 0.0001, timeSec));
  let entry = timeline.entries[timeline.entries.length - 1];
  for (let i = 0; i < timeline.entries.length; i++) {
    if (clampedT < timeline.entries[i].endSec) {
      entry = timeline.entries[i];
      break;
    }
  }

  const { slide, slideIndex } = entry;
  let phase: RenderFrameState['phase'] = 'statement';
  let phaseProgress = 0;
  let activeOptionIndex = -1;
  let revealedOptionCount = -1;
  let countdownRemaining = entry.countdownTotal;
  let revealElapsed = 0;
  let fadeAlpha = 1;

  if (clampedT < entry.fadeInEndSec) {
    phase = 'statement';
    fadeAlpha = Math.max(0, Math.min(1, (clampedT - entry.startSec) / FADE_IN_SEC));
  } else if (clampedT < entry.statementEndSec) {
    phase = 'statement';
    phaseProgress =
      (clampedT - entry.fadeInEndSec) /
      Math.max(0.001, entry.statementEndSec - entry.fadeInEndSec);
  } else if (clampedT < entry.countdownStartSec) {
    phase = 'option';
    for (let i = 0; i < entry.optionWindows.length; i++) {
      const win = entry.optionWindows[i];
      if (clampedT >= win.startSec) {
        revealedOptionCount = i;
        if (clampedT < win.endSec) {
          activeOptionIndex = i;
          phaseProgress =
            (clampedT - win.startSec) / Math.max(0.001, win.endSec - win.startSec);
        }
      }
    }
  } else if (clampedT < entry.countdownEndSec) {
    phase = 'countdown';
    revealedOptionCount = slide.options.length - 1;
    const elapsed = clampedT - entry.countdownStartSec;
    countdownRemaining = Math.max(0, entry.countdownTotal - elapsed);
    phaseProgress = Math.min(1, elapsed / entry.countdownTotal);
  } else if (clampedT < entry.transitionStartSec) {
    phase = 'reveal';
    revealedOptionCount = slide.options.length - 1;
    countdownRemaining = 0;
    revealElapsed = clampedT - entry.revealStartSec;
    phaseProgress = Math.min(
      1,
      revealElapsed / Math.max(0.001, entry.revealEndSec - entry.revealStartSec),
    );
  } else {
    revealedOptionCount = slide.options.length - 1;
    countdownRemaining = 0;
    revealElapsed = clampedT - entry.revealStartSec;
    if (entry.hasTransitionFadeOut) {
      phase = 'transition';
      fadeAlpha = Math.max(
        0,
        1 - (clampedT - entry.transitionStartSec) / FADE_OUT_SEC,
      );
    } else {
      phase = 'reveal';
      fadeAlpha = 1;
    }
  }

  return {
    entry,
    state: {
      slide,
      slideIndex,
      totalSlides,
      phase,
      phaseProgress,
      activeOptionIndex,
      revealedOptionCount,
      countdownRemaining,
      countdownTotal: entry.countdownTotal,
      revealElapsed,
      clock: clampedT,
      fadeAlpha,
    },
  };
}

function getTargetVideoBitrate(
  resolution: ExportResolution,
  fps: ExportFps,
): number {
  const baseMap: Record<ExportResolution, number> = {
    '720p': 6_000_000,
    '1080p': 12_000_000,
    '1440p': 20_000_000,
    '4k': 35_000_000,
  };
  const base = baseMap[resolution] ?? 12_000_000;
  return fps === 60 ? Math.round(base * 1.35) : base;
}

async function selectSupportedVideoConfig(
  format: ExportFormat,
  width: number,
  height: number,
  fps: ExportFps,
  bitrate: number,
): Promise<{
  config: VideoEncoderConfig;
  webmCodec: 'V_VP9' | 'V_VP8';
}> {
  const isHighRes = Math.max(width, height) > 1920;

  if (format === 'mp4' || format === 'mov') {
    const codecCandidates = isHighRes
      ? [
          'avc1.640033', // High Profile Level 5.1 (4K30/2K60)
          'avc1.640034', // High Profile Level 5.2 (4K60)
          'avc1.4d0033', // Main Profile Level 5.1
          'avc1.420033', // Baseline Level 5.1
          'avc1.640032', // High Profile Level 5.0
          'avc1.64002a', // High Profile Level 4.2
        ]
      : [
          'avc1.64002a', // High Profile Level 4.2 (1080p60)
          'avc1.640029', // High Profile Level 4.1 (1080p30)
          'avc1.640028', // High Profile Level 4.0
          'avc1.4d002a', // Main Profile Level 4.2
          'avc1.640033', // High Profile Level 5.1
          'avc1.42001f', // Baseline Level 3.1
        ];

    const accelModes: HardwareAcceleration[] = [
      'prefer-hardware',
      'no-preference',
      'prefer-software',
    ];

    for (const hardwareAcceleration of accelModes) {
      for (const codec of codecCandidates) {
        const config: VideoEncoderConfig = {
          codec,
          width,
          height,
          bitrate,
          framerate: fps,
          hardwareAcceleration,
          avc: { format: 'avc' },
        };
        try {
          const support = await VideoEncoder.isConfigSupported(config);
          if (support.supported) {
            return { config: support.config ?? config, webmCodec: 'V_VP9' };
          }
        } catch {
          // try next candidate
        }
      }
    }
    throw new Error(
      'Your browser does not support H.264 MP4 encoding at this resolution. Try Full HD (1080p) or WebM format.',
    );
  }

  // WebM format: probe VP9 (4K-capable first), then VP8
  const webmCandidates: Array<{ codec: string; muxerCodec: 'V_VP9' | 'V_VP8' }> =
    isHighRes
      ? [
          { codec: 'vp09.00.51.08', muxerCodec: 'V_VP9' },
          { codec: 'vp09.00.50.08', muxerCodec: 'V_VP9' },
          { codec: 'vp09.00.41.08', muxerCodec: 'V_VP9' },
          { codec: 'vp8', muxerCodec: 'V_VP8' },
        ]
      : [
          { codec: 'vp09.00.41.08', muxerCodec: 'V_VP9' },
          { codec: 'vp09.00.31.08', muxerCodec: 'V_VP9' },
          { codec: 'vp09.00.51.08', muxerCodec: 'V_VP9' },
          { codec: 'vp8', muxerCodec: 'V_VP8' },
        ];

  const accelModes: HardwareAcceleration[] = ['prefer-hardware', 'no-preference'];
  for (const hardwareAcceleration of accelModes) {
    for (const cand of webmCandidates) {
      const config: VideoEncoderConfig = {
        codec: cand.codec,
        width,
        height,
        bitrate,
        framerate: fps,
        hardwareAcceleration,
      };
      try {
        const support = await VideoEncoder.isConfigSupported(config);
        if (support.supported) {
          return {
            config: support.config ?? config,
            webmCodec: cand.muxerCodec,
          };
        }
      } catch {
        // try next candidate
      }
    }
  }
  throw new Error('Your browser does not support WebM VP9/VP8 video encoding.');
}

async function selectSupportedAudioConfig(
  format: ExportFormat,
): Promise<AudioEncoderConfig | null> {
  if (typeof AudioEncoder === 'undefined' || typeof AudioData === 'undefined') {
    return null;
  }
  const codec = format === 'webm' ? 'opus' : 'mp4a.40.2';
  const config: AudioEncoderConfig = {
    codec,
    numberOfChannels: 2,
    sampleRate: 48000,
    bitrate: 128_000,
  };
  try {
    const support = await AudioEncoder.isConfigSupported(config);
    if (support.supported) {
      return support.config ?? config;
    }
  } catch {
    // audio encoding unavailable; export video-only cleanly
  }
  return null;
}

async function renderOfflineSfxTrack(
  timeline: BuiltTimeline,
  soundEffects: boolean,
  sampleRate = 48000,
): Promise<AudioBuffer> {
  const totalSamples = Math.max(
    sampleRate,
    Math.ceil((timeline.totalDurationSec + 0.15) * sampleRate),
  );
  const offlineCtx = new OfflineAudioContext(2, totalSamples, sampleRate);

  if (soundEffects) {
    const masterGain = offlineCtx.createGain();
    masterGain.gain.value = 1.0;
    masterGain.connect(offlineCtx.destination);

    for (const ev of timeline.audioEvents) {
      if (ev.type === 'optionPop') {
        playOptionPopSfx(offlineCtx, masterGain, ev.timeSec);
      } else if (ev.type === 'countdownTick') {
        playCountdownTickSfx(
          offlineCtx,
          masterGain,
          ev.secondsLeft ?? 1,
          ev.timeSec,
        );
      } else if (ev.type === 'revealChime') {
        playRevealChimeSfx(offlineCtx, masterGain, ev.timeSec);
      } else if (ev.type === 'transitionSwoosh') {
        playTransitionSwooshSfx(offlineCtx, masterGain, ev.timeSec);
      }
    }
  }

  return offlineCtx.startRendering();
}

export function isWebCodecsSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof VideoEncoder !== 'undefined' &&
    typeof VideoFrame !== 'undefined'
  );
}

export function getFormatMeta(format: ExportFormat): {
  extension: string;
  mimeType: string;
  label: string;
} {
  switch (format) {
    case 'mp4':
      return { extension: 'mp4', mimeType: 'video/mp4', label: 'MP4 (H.264)' };
    case 'mov':
      return {
        extension: 'mov',
        mimeType: 'video/quicktime',
        label: 'MOV (QuickTime)',
      };
    case 'webm':
      return {
        extension: 'webm',
        mimeType: 'video/webm',
        label: 'WebM (VP9)',
      };
  }
}

export interface FastExportOptions {
  slides: QuizSlide[];
  settings: ProjectSettings;
  previewCanvas?: HTMLCanvasElement | null;
  signal: AbortSignal;
  onProgress?: (info: ExportProgressInfo) => void;
  onActiveSlideChange?: (slideIndex: number) => void;
}

export async function exportQuizVideoFast({
  slides,
  settings,
  previewCanvas,
  signal,
  onProgress,
  onActiveSlideChange,
}: FastExportOptions): Promise<FastExportResult> {
  if (slides.length === 0) {
    throw new Error('Add at least one quiz slide before exporting.');
  }
  if (!isWebCodecsSupported()) {
    throw new Error(
      'Hardware-accelerated WebCodecs export is unavailable in this browser.',
    );
  }

  const exportStartPerf = performance.now();
  const format = settings.exportFormat ?? 'mp4';
  const resolution = settings.exportResolution ?? '1080p';
  const fps: ExportFps = settings.exportFps === 60 ? 60 : 30;
  const { width, height } = getExportDimensions(settings.aspectRatio, resolution);
  const { extension, mimeType } = getFormatMeta(format);

  // 1. Preload all images, videos, and fonts
  onProgress?.({
    stage: 'preparing',
    percent: 2,
    currentFrame: 0,
    totalFrames: 1,
    slideIndex: 0,
    totalSlides: slides.length,
    speedMultiplier: 0,
    elapsedSec: 0,
    label: `Preparing ${resolution.toUpperCase()} ${format.toUpperCase()} (${width}×${height})...`,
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
    ...imageUrls.map((u) => loadImageCached(u)),
    ...videoUrls.map((u) => loadVideoCached(u)),
    document.fonts?.ready ?? Promise.resolve(),
  ]);

  if (signal.aborted) {
    throw new DOMException('Aborted', 'AbortError');
  }

  // Pause live playback on any option videos before frame-accurate offline seeking
  pauseAllCachedVideos();

  // 2. Build deterministic timeline & check codec support
  const timeline = buildQuizTimeline(slides, settings);
  const totalFrames = Math.max(1, Math.ceil(timeline.totalDurationSec * fps));
  const bitrate = getTargetVideoBitrate(resolution, fps);

  const [{ config: videoConfig, webmCodec }, audioConfig] = await Promise.all([
    selectSupportedVideoConfig(format, width, height, fps, bitrate),
    settings.soundEffects
      ? selectSupportedAudioConfig(format)
      : Promise.resolve(null),
  ]);

  if (signal.aborted) {
    throw new DOMException('Aborted', 'AbortError');
  }

  // 3. Dynamically load & create muxer for MP4 / MOV or WebM
  const isMp4Family = format === 'mp4' || format === 'mov';

  let mp4Target: { buffer: ArrayBuffer } | null = null;
  let mp4Muxer: {
    addVideoChunk: (
      chunk: EncodedVideoChunk,
      meta?: EncodedVideoChunkMetadata,
    ) => void;
    addAudioChunk: (
      chunk: EncodedAudioChunk,
      meta?: EncodedAudioChunkMetadata,
    ) => void;
    finalize: () => void;
  } | null = null;

  let webmTarget: { buffer: ArrayBuffer } | null = null;
  let webmMuxer: {
    addVideoChunk: (
      chunk: EncodedVideoChunk,
      meta?: EncodedVideoChunkMetadata,
    ) => void;
    addAudioChunk: (
      chunk: EncodedAudioChunk,
      meta?: EncodedAudioChunkMetadata,
    ) => void;
    finalize: () => void;
  } | null = null;

  if (isMp4Family) {
    const { ArrayBufferTarget, Muxer } = await import('mp4-muxer');
    const target = new ArrayBufferTarget();
    mp4Target = target;
    mp4Muxer = new Muxer({
      target,
      video: {
        codec: 'avc',
        width,
        height,
      },
      audio: audioConfig
        ? {
            codec: 'aac',
            numberOfChannels: 2,
            sampleRate: 48000,
          }
        : undefined,
      fastStart: 'in-memory',
      firstTimestampBehavior: 'offset',
    });
  } else {
    const { ArrayBufferTarget, Muxer } = await import('webm-muxer');
    const target = new ArrayBufferTarget();
    webmTarget = target;
    webmMuxer = new Muxer({
      target,
      video: {
        codec: webmCodec,
        width,
        height,
        frameRate: fps,
      },
      audio: audioConfig
        ? {
            codec: 'A_OPUS',
            numberOfChannels: 2,
            sampleRate: 48000,
          }
        : undefined,
      firstTimestampBehavior: 'offset',
    });
  }

  let encoderError: Error | null = null;

  const videoEncoder = new VideoEncoder({
    output: (chunk, meta) => {
      if (mp4Muxer) {
        mp4Muxer.addVideoChunk(chunk, meta);
      } else if (webmMuxer) {
        webmMuxer.addVideoChunk(chunk, meta);
      }
    },
    error: (err) => {
      encoderError = err instanceof Error ? err : new Error(String(err));
    },
  });
  videoEncoder.configure(videoConfig);

  let audioEncoder: AudioEncoder | null = null;
  if (audioConfig) {
    audioEncoder = new AudioEncoder({
      output: (chunk, meta) => {
        if (mp4Muxer) {
          mp4Muxer.addAudioChunk(chunk, meta);
        } else if (webmMuxer) {
          webmMuxer.addAudioChunk(chunk, meta);
        }
      },
      error: (err) => {
        encoderError = err instanceof Error ? err : new Error(String(err));
      },
    });
    audioEncoder.configure(audioConfig);
  }

  // Dedicated high-resolution offscreen canvas for native 720p/1080p/1440p/4K rendering
  const exportCanvas = document.createElement('canvas');
  exportCanvas.width = width;
  exportCanvas.height = height;
  const exportCtx = exportCanvas.getContext('2d', { alpha: false });
  if (!exportCtx) {
    throw new Error('Could not initialize high-resolution export canvas.');
  }
  const previewCtx = previewCanvas?.getContext('2d') ?? null;

  try {
    // 4. Render & encode complete offline SFX audio track in ~50ms
    if (audioEncoder && audioConfig) {
      onProgress?.({
        stage: 'audio',
        percent: 5,
        currentFrame: 0,
        totalFrames,
        slideIndex: 0,
        totalSlides: slides.length,
        speedMultiplier: 0,
        elapsedSec: (performance.now() - exportStartPerf) / 1000,
        label: 'Rendering broadcast sound effects...',
      });

      const audioBuffer = await renderOfflineSfxTrack(
        timeline,
        settings.soundEffects,
        48000,
      );

      if (signal.aborted) {
        throw new DOMException('Aborted', 'AbortError');
      }

      const left = audioBuffer.getChannelData(0);
      const right =
        audioBuffer.numberOfChannels > 1
          ? audioBuffer.getChannelData(1)
          : left;
      const sampleRate = audioBuffer.sampleRate;
      const chunkFrames = format === 'webm' ? 960 : 1024;
      const totalSamples = audioBuffer.length;

      for (let offset = 0; offset < totalSamples; offset += chunkFrames) {
        if (signal.aborted) throw new DOMException('Aborted', 'AbortError');
        if (encoderError) throw encoderError;

        const frameCount = Math.min(chunkFrames, totalSamples - offset);
        const planar = new Float32Array(frameCount * 2);
        planar.set(left.subarray(offset, offset + frameCount), 0);
        planar.set(right.subarray(offset, offset + frameCount), frameCount);

        const audioData = new AudioData({
          format: 'f32-planar',
          sampleRate,
          numberOfFrames: frameCount,
          numberOfChannels: 2,
          timestamp: Math.round((offset / sampleRate) * 1_000_000),
          data: planar,
        });
        audioEncoder.encode(audioData);
        audioData.close();

        if (audioEncoder.encodeQueueSize > 24) {
          await new Promise((r) => window.setTimeout(r, 2));
        }
      }
    }

    // 5. Render & hardware-encode every video frame faster-than-real-time
    const frameDurationUs = Math.round(1_000_000 / fps);
    const keyFrameInterval = fps * 2;
    let lastReportedSlide = -1;
    let lastUiUpdatePerf = 0;

    for (let frameIdx = 0; frameIdx < totalFrames; frameIdx++) {
      if (signal.aborted) {
        throw new DOMException('Aborted', 'AbortError');
      }
      if (encoderError) {
        throw encoderError;
      }

      const timeSec = frameIdx / fps;
      const { entry, state } = evaluateTimelineAt(
        timeline,
        timeSec,
        slides.length,
      );

      if (entry.slideIndex !== lastReportedSlide) {
        lastReportedSlide = entry.slideIndex;
        onActiveSlideChange?.(entry.slideIndex);
      }

      // If this slide contains 1:1 muted video clips, seek them accurately
      if (entry.hasOptionVideos) {
        await seekSlideVideosForOfflineFrame(
          entry.slide.options,
          timeSec - entry.startSec,
        );
      }

      // Render razor-sharp frame natively at target resolution (720p/1080p/1440p/4K)
      renderQuizFrame(exportCtx, state, settings);

      // Backpressure guard so RAM/VRAM stays low even in 4K
      while (videoEncoder.encodeQueueSize > 8) {
        if (signal.aborted) throw new DOMException('Aborted', 'AbortError');
        if (encoderError) throw encoderError;
        await new Promise((r) => window.setTimeout(r, 4));
      }

      const timestampUs = Math.round(frameIdx * (1_000_000 / fps));
      const frame = new VideoFrame(exportCanvas, {
        timestamp: timestampUs,
        duration: frameDurationUs,
      });

      videoEncoder.encode(frame, {
        keyFrame: frameIdx % keyFrameInterval === 0,
      });
      frame.close();

      // Update live preview canvas + progress bar smoothly without slowing encoder
      const nowPerf = performance.now();
      if (nowPerf - lastUiUpdatePerf >= 70 || frameIdx === totalFrames - 1) {
        lastUiUpdatePerf = nowPerf;
        if (previewCtx && previewCanvas) {
          previewCtx.drawImage(
            exportCanvas,
            0,
            0,
            previewCanvas.width,
            previewCanvas.height,
          );
        }
        const elapsedSec = Math.max(0.05, (nowPerf - exportStartPerf) / 1000);
        const speedMultiplier = timeSec / elapsedSec;
        const percent = Math.min(
          96,
          Math.round(6 + ((frameIdx + 1) / totalFrames) * 90),
        );
        onProgress?.({
          stage: 'encoding',
          percent,
          currentFrame: frameIdx + 1,
          totalFrames,
          slideIndex: entry.slideIndex,
          totalSlides: slides.length,
          speedMultiplier,
          elapsedSec,
          label: `Encoding ${resolution.toUpperCase()} ${format.toUpperCase()} · ${percent}% (${speedMultiplier.toFixed(1)}× speed)`,
        });
        // Yield briefly to keep UI and Stop button instantly responsive
        await new Promise((r) => window.setTimeout(r, 0));
      }
    }

    // 6. Flush encoders and finalize muxer container
    onProgress?.({
      stage: 'muxing',
      percent: 98,
      currentFrame: totalFrames,
      totalFrames,
      slideIndex: slides.length - 1,
      totalSlides: slides.length,
      speedMultiplier:
        timeline.totalDurationSec /
        Math.max(0.05, (performance.now() - exportStartPerf) / 1000),
      elapsedSec: (performance.now() - exportStartPerf) / 1000,
      label: `Finalizing ${format.toUpperCase()} file...`,
    });

    await videoEncoder.flush();
    if (audioEncoder) {
      await audioEncoder.flush();
    }
    if (encoderError) {
      throw encoderError;
    }

    let arrayBuffer: ArrayBuffer;
    if (mp4Muxer && mp4Target) {
      mp4Muxer.finalize();
      arrayBuffer = mp4Target.buffer;
    } else if (webmMuxer && webmTarget) {
      webmMuxer.finalize();
      arrayBuffer = webmTarget.buffer;
    } else {
      throw new Error('Muxer failed to produce output container.');
    }

    const blob = new Blob([arrayBuffer], { type: mimeType });
    const exportElapsedSec = (performance.now() - exportStartPerf) / 1000;

    onProgress?.({
      stage: 'done',
      percent: 100,
      currentFrame: totalFrames,
      totalFrames,
      slideIndex: slides.length - 1,
      totalSlides: slides.length,
      speedMultiplier: timeline.totalDurationSec / Math.max(0.05, exportElapsedSec),
      elapsedSec: exportElapsedSec,
      label: `${format.toUpperCase()} ready in ${exportElapsedSec.toFixed(1)}s`,
    });

    return {
      blob,
      format,
      extension,
      mimeType,
      width,
      height,
      fps,
      durationSec: timeline.totalDurationSec,
      exportElapsedSec,
      sizeBytes: blob.size,
    };
  } finally {
    pauseAllCachedVideos();
    try {
      if (videoEncoder.state !== 'closed') videoEncoder.close();
    } catch {
      // ignore close errors
    }
    try {
      if (audioEncoder && audioEncoder.state !== 'closed') audioEncoder.close();
    } catch {
      // ignore close errors
    }
  }
}
