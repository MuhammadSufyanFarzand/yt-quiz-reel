import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Download,
  Film,
  Loader2,
  Play,
  Square,
} from 'lucide-react';
import {
  createBlankSlide,
  DEFAULT_SETTINGS,
  DEFAULT_SLIDES,
} from './data/defaultSlides';
import {
  getCanvasDimensions,
  loadImageCached,
  loadVideoCached,
  pauseAllCachedVideos,
  playSlideVideos,
  renderQuizFrame,
} from './lib/canvasRenderer';
import { PlaybackProgressEvent, runQuizSequence } from './lib/videoRunner';
import {
  buildQuizTimeline,
  exportQuizVideoFast,
  ExportProgressInfo,
  getFormatMeta,
  isWebCodecsSupported,
} from './lib/fastExporter';
import {
  ExportFormat,
  ExportResolution,
  ProjectSettings,
  QuizSlide,
  RenderFrameState,
} from './types/quiz';
import { SlideSidebar } from './components/SlideSidebar';
import { SlideEditorPanel } from './components/SlideEditorPanel';
import { StyleVoicePanel } from './components/StyleVoicePanel';
import { ScriptOverviewPanel } from './components/ScriptOverviewPanel';
import { ExportedVideoState, ExportModal } from './components/ExportModal';

type InspectorTab = 'editor' | 'style' | 'timeline';

const STORAGE_KEY_SLIDES = 'quizreel_studio_slides_v3';
const STORAGE_KEY_SETTINGS = 'quizreel_studio_settings_v3';

const VALID_THEMES = new Set([
  'midnight',
  'studio-light',
  'emerald-quiz',
  'crimson-stage',
]);
const VALID_EXPORT_FORMATS = new Set<ExportFormat>(['mp4', 'mov', 'webm']);
const VALID_EXPORT_RESOLUTIONS = new Set<ExportResolution>([
  '720p',
  '1080p',
  '1440p',
  '4k',
]);

function loadInitialSlides(): QuizSlide[] {
  try {
    const raw =
      window.localStorage.getItem(STORAGE_KEY_SLIDES) ||
      window.localStorage.getItem('quizreel_studio_slides_v2');
    if (!raw) return DEFAULT_SLIDES;
    const parsed = JSON.parse(raw) as QuizSlide[];
    if (Array.isArray(parsed) && parsed.length > 0) {
      const cleaned = parsed
        .filter(
          (s) =>
            s &&
            typeof s.id === 'string' &&
            Array.isArray(s.options) &&
            s.options.length >= 2,
        )
        .map((s) => ({
          id: s.id,
          statement: typeof s.statement === 'string' ? s.statement : '',
          statementSeconds:
            Number.isFinite(Number(s.statementSeconds)) &&
            Number(s.statementSeconds) >= 0.5
              ? Number(s.statementSeconds)
              : DEFAULT_SETTINGS.statementDuration,
          options: s.options.map((o) => ({
            key: o.key,
            text: typeof o.text === 'string' ? o.text : '',
            imageUrl: typeof o.imageUrl === 'string' ? o.imageUrl : undefined,
            showTextWithImage: o.showTextWithImage !== false,
            durationSeconds:
              Number.isFinite(Number(o.durationSeconds)) &&
              Number(o.durationSeconds) >= 0.5
                ? Number(o.durationSeconds)
                : DEFAULT_SETTINGS.optionDuration,
          })),
          correctKey: s.correctKey || 'A',
          countdownSeconds:
            Number.isFinite(Number(s.countdownSeconds)) &&
            Number(s.countdownSeconds) >= 1
              ? Number(s.countdownSeconds)
              : 5,
          revealSeconds:
            Number.isFinite(Number(s.revealSeconds)) &&
            Number(s.revealSeconds) >= 0.5
              ? Number(s.revealSeconds)
              : DEFAULT_SETTINGS.revealDuration,
        }));
      if (cleaned.length > 0) return cleaned;
    }
  } catch {
    // ignore storage read error
  }
  return DEFAULT_SLIDES;
}

function loadInitialSettings(): ProjectSettings {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_SETTINGS);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<ProjectSettings>;
    return {
      title:
        typeof parsed.title === 'string' && parsed.title.trim()
          ? parsed.title
          : DEFAULT_SETTINGS.title,
      aspectRatio: parsed.aspectRatio === '16:9' ? '16:9' : '9:16',
      theme:
        parsed.theme && VALID_THEMES.has(parsed.theme)
          ? parsed.theme
          : DEFAULT_SETTINGS.theme,
      statementDuration:
        Number.isFinite(Number(parsed.statementDuration)) &&
        Number(parsed.statementDuration) >= 0.5
          ? Number(parsed.statementDuration)
          : DEFAULT_SETTINGS.statementDuration,
      optionDuration:
        Number.isFinite(Number(parsed.optionDuration)) &&
        Number(parsed.optionDuration) >= 0.5
          ? Number(parsed.optionDuration)
          : DEFAULT_SETTINGS.optionDuration,
      revealDuration:
        Number.isFinite(Number(parsed.revealDuration)) &&
        Number(parsed.revealDuration) >= 0.5
          ? Number(parsed.revealDuration)
          : DEFAULT_SETTINGS.revealDuration,
      soundEffects:
        typeof parsed.soundEffects === 'boolean'
          ? parsed.soundEffects
          : DEFAULT_SETTINGS.soundEffects,
      exportFormat:
        parsed.exportFormat && VALID_EXPORT_FORMATS.has(parsed.exportFormat)
          ? parsed.exportFormat
          : DEFAULT_SETTINGS.exportFormat,
      exportResolution:
        parsed.exportResolution &&
        VALID_EXPORT_RESOLUTIONS.has(parsed.exportResolution)
          ? parsed.exportResolution
          : DEFAULT_SETTINGS.exportResolution,
      exportFps: parsed.exportFps === 60 ? 60 : DEFAULT_SETTINGS.exportFps,
    };
  } catch {
    // ignore storage read error
  }
  return DEFAULT_SETTINGS;
}

export default function App() {
  const [slides, setSlides] = useState<QuizSlide[]>(() => loadInitialSlides());
  const [settings, setSettings] = useState<ProjectSettings>(() =>
    loadInitialSettings(),
  );
  const [activeSlideId, setActiveSlideId] = useState<string>(
    () => slides[0]?.id ?? DEFAULT_SLIDES[0].id,
  );
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>('editor');

  // Playback & Export status
  const [runMode, setRunMode] = useState<'idle' | 'preview' | 'export'>('idle');
  const [progressEvent, setProgressEvent] =
    useState<PlaybackProgressEvent | null>(null);
  const [exportProgress, setExportProgress] =
    useState<ExportProgressInfo | null>(null);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [exportedVideo, setExportedVideo] =
    useState<ExportedVideoState | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const statementInputRef = useRef<HTMLTextAreaElement | null>(null);

  const activeSlideIndex = useMemo(() => {
    const idx = slides.findIndex((s) => s.id === activeSlideId);
    return idx >= 0 ? idx : 0;
  }, [slides, activeSlideId]);

  const activeSlide = slides[activeSlideIndex] ?? slides[0];

  const estimatedDurationSec = useMemo(
    () => buildQuizTimeline(slides, settings).totalDurationSec,
    [slides, settings],
  );

  // Persist slides and settings cleanly to localStorage (strip session-only blob video URLs)
  useEffect(() => {
    try {
      const serializable = slides.map((s) => ({
        ...s,
        options: s.options.map((o) => ({
          ...o,
          videoUrl:
            o.videoUrl && !o.videoUrl.startsWith('blob:')
              ? o.videoUrl
              : undefined,
        })),
      }));
      window.localStorage.setItem(
        STORAGE_KEY_SLIDES,
        JSON.stringify(serializable),
      );
    } catch {
      // Ignore quota exceeded if user uploads huge images
    }
  }, [slides]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY_SETTINGS,
        JSON.stringify(settings),
      );
    } catch {
      // ignore storage write error
    }
  }, [settings]);

  // Revoke exported object URL on replace/unmount
  useEffect(() => {
    return () => {
      if (exportedVideo?.url) {
        URL.revokeObjectURL(exportedVideo.url);
      }
    };
  }, [exportedVideo]);

  // Keep live static preview canvas rendered whenever editing in idle state
  const drawIdleFrame = useCallback(() => {
    if (runMode !== 'idle' || !canvasRef.current || !activeSlide) return;
    const canvas = canvasRef.current;
    const { width, height } = getCanvasDimensions(settings.aspectRatio);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const idleState: RenderFrameState = {
      slide: activeSlide,
      slideIndex: activeSlideIndex,
      totalSlides: slides.length,
      phase: 'idle',
      phaseProgress: 0,
      activeOptionIndex: -1,
      revealedOptionCount: activeSlide.options.length - 1,
      countdownRemaining: activeSlide.countdownSeconds,
      countdownTotal: activeSlide.countdownSeconds,
      revealElapsed: 0,
      clock: 0,
      fadeAlpha: 1,
    };

    renderQuizFrame(ctx, idleState, settings);
  }, [runMode, activeSlide, activeSlideIndex, slides.length, settings]);

  useEffect(() => {
    drawIdleFrame();
    if (!activeSlide || runMode !== 'idle') return;
    let cancelled = false;
    let rafId = 0;

    const imageUrls = activeSlide.options
      .map((o) => o.imageUrl)
      .filter((u): u is string => Boolean(u));
    const videoUrls = activeSlide.options
      .map((o) => o.videoUrl)
      .filter((u): u is string => Boolean(u));

    if (imageUrls.length > 0) {
      void Promise.all(imageUrls.map((u) => loadImageCached(u))).then(() => {
        if (!cancelled) drawIdleFrame();
      });
    }

    if (videoUrls.length > 0) {
      void Promise.all(videoUrls.map((u) => loadVideoCached(u))).then(() => {
        if (cancelled) return;
        void playSlideVideos(activeSlide.options, false);
        const tick = () => {
          if (cancelled) return;
          drawIdleFrame();
          rafId = window.requestAnimationFrame(tick);
        };
        rafId = window.requestAnimationFrame(tick);
      });
    } else {
      pauseAllCachedVideos();
    }

    if (document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (!cancelled) drawIdleFrame();
      });
    }

    return () => {
      cancelled = true;
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [drawIdleFrame, activeSlide, runMode]);

  const handleStop = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setRunMode('idle');
    setProgressEvent(null);
    setExportProgress(null);
  }, []);

  const handleUpdateSlide = (updated: QuizSlide) => {
    setSlides((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item)),
    );
  };

  const handleAddSlide = () => {
    const newSlide = createBlankSlide(slides.length + 1, settings);
    setSlides((prev) => [...prev, newSlide]);
    setActiveSlideId(newSlide.id);
    setInspectorTab('editor');
    window.setTimeout(() => {
      statementInputRef.current?.focus();
      statementInputRef.current?.select();
    }, 40);
  };

  const handleDoneSlide = () => {
    if (activeSlideIndex < slides.length - 1) {
      setActiveSlideId(slides[activeSlideIndex + 1].id);
    }
  };

  const handleDoneAndNext = () => {
    const newSlide = createBlankSlide(slides.length + 1, settings);
    setSlides((prev) => {
      const next = [...prev];
      next.splice(activeSlideIndex + 1, 0, newSlide);
      return next;
    });
    setActiveSlideId(newSlide.id);
    setInspectorTab('editor');
    window.setTimeout(() => {
      statementInputRef.current?.focus();
      statementInputRef.current?.select();
    }, 40);
  };

  const handleApplyDefaultsToAllSlides = () => {
    setSlides((prev) =>
      prev.map((slide) => ({
        ...slide,
        statementSeconds: settings.statementDuration,
        revealSeconds: settings.revealDuration,
        options: slide.options.map((opt) => ({
          ...opt,
          durationSeconds: settings.optionDuration,
        })),
      })),
    );
  };

  const handleDuplicateSlide = (id: string) => {
    const idx = slides.findIndex((s) => s.id === id);
    if (idx < 0) return;
    const source = slides[idx];
    const copy: QuizSlide = {
      ...source,
      id: `slide-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      options: source.options.map((o) => ({ ...o })),
    };
    setSlides((prev) => {
      const next = [...prev];
      next.splice(idx + 1, 0, copy);
      return next;
    });
    setActiveSlideId(copy.id);
  };

  const handleDeleteSlide = (id: string) => {
    if (slides.length <= 1) return;
    const idx = slides.findIndex((s) => s.id === id);
    const filtered = slides.filter((s) => s.id !== id);
    setSlides(filtered);
    if (activeSlideId === id) {
      const fallbackIdx = Math.max(0, Math.min(idx, filtered.length - 1));
      setActiveSlideId(filtered[fallbackIdx].id);
    }
  };

  const handleMoveSlide = (id: string, direction: 'up' | 'down') => {
    const idx = slides.findIndex((s) => s.id === id);
    if (idx < 0) return;
    const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= slides.length) return;
    setSlides((prev) => {
      const next = [...prev];
      const [item] = next.splice(idx, 1);
      next.splice(targetIdx, 0, item);
      return next;
    });
  };

  const triggerFileDownload = (url: string, filename: string) => {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const buildExportFilename = (ext: string) => {
    const slug = (settings.title || 'quizreel-video')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const ratioTag = settings.aspectRatio === '9:16' ? '9x16' : '16x9';
    return `${slug || 'quizreel-video'}-${ratioTag}-${settings.exportResolution}.${ext}`;
  };

  const startPlayback = async (
    targetSlides: QuizSlide[],
    followSlideSelection: boolean,
  ) => {
    if (!canvasRef.current || targetSlides.length === 0) return;
    setErrorMessage(null);
    abortRef.current?.abort();

    const controller = new AbortController();
    abortRef.current = controller;
    setRunMode('preview');
    setProgressEvent({
      stage: 'preparing',
      slideIndex: 0,
      totalSlides: targetSlides.length,
      label: 'Preparing preview...',
    });

    try {
      await runQuizSequence({
        canvas: canvasRef.current,
        slides: targetSlides,
        settings,
        mode: 'preview',
        signal: controller.signal,
        onProgress: (ev) => setProgressEvent(ev),
        onActiveSlideChange: (idx) => {
          if (followSlideSelection && targetSlides[idx]) {
            setActiveSlideId(targetSlides[idx].id);
          }
        },
      });
    } catch (err) {
      if ((err as DOMException)?.name !== 'AbortError') {
        const msg =
          err instanceof Error
            ? err.message
            : 'Playback encountered an error.';
        setErrorMessage(msg);
      }
    } finally {
      abortRef.current = null;
      setRunMode('idle');
      setProgressEvent(null);
    }
  };

  const startFastExport = async () => {
    if (slides.length === 0) return;
    setErrorMessage(null);
    if (exportedVideo?.url) {
      URL.revokeObjectURL(exportedVideo.url);
      setExportedVideo(null);
    }
    abortRef.current?.abort();

    const controller = new AbortController();
    abortRef.current = controller;
    setRunMode('export');
    setExportModalOpen(true);

    try {
      if (isWebCodecsSupported()) {
        const result = await exportQuizVideoFast({
          slides,
          settings,
          previewCanvas: canvasRef.current,
          signal: controller.signal,
          onProgress: (info) => {
            setExportProgress(info);
            setProgressEvent({
              stage: info.stage === 'done' ? 'done' : 'encoding',
              slideIndex: info.slideIndex,
              totalSlides: info.totalSlides,
              label: info.label,
            });
          },
          onActiveSlideChange: (idx) => {
            if (slides[idx]) {
              setActiveSlideId(slides[idx].id);
            }
          },
        });

        const filename = buildExportFilename(result.extension);
        const url = URL.createObjectURL(result.blob);
        setExportedVideo({ url, filename, result });
        triggerFileDownload(url, filename);
      } else if (canvasRef.current) {
        // Fallback for browsers without WebCodecs
        const fallbackStart = performance.now();
        const blob = await runQuizSequence({
          canvas: canvasRef.current,
          slides,
          settings,
          mode: 'export',
          signal: controller.signal,
          onProgress: (ev) => setProgressEvent(ev),
          onActiveSlideChange: (idx) => {
            if (slides[idx]) setActiveSlideId(slides[idx].id);
          },
        });
        if (blob) {
          const isMp4Blob = blob.type.includes('mp4');
          const ext = isMp4Blob ? 'mp4' : 'webm';
          const filename = buildExportFilename(ext);
          const url = URL.createObjectURL(blob);
          const meta = getFormatMeta(isMp4Blob ? 'mp4' : 'webm');
          setExportedVideo({
            url,
            filename,
            result: {
              blob,
              format: isMp4Blob ? 'mp4' : 'webm',
              extension: meta.extension,
              mimeType: blob.type || meta.mimeType,
              width: canvasRef.current.width,
              height: canvasRef.current.height,
              fps: 30,
              durationSec: estimatedDurationSec,
              exportElapsedSec: (performance.now() - fallbackStart) / 1000,
              sizeBytes: blob.size,
            },
          });
          triggerFileDownload(url, filename);
        }
      }
    } catch (err) {
      if ((err as DOMException)?.name !== 'AbortError') {
        const msg =
          err instanceof Error
            ? err.message
            : 'Video export encountered an error.';
        setErrorMessage(msg);
      }
    } finally {
      abortRef.current = null;
      setRunMode('idle');
      setProgressEvent(null);
      setExportProgress(null);
    }
  };

  const handleResetDemo = () => {
    setSlides(DEFAULT_SLIDES);
    setSettings(DEFAULT_SETTINGS);
    setActiveSlideId(DEFAULT_SLIDES[0].id);
    setErrorMessage(null);
  };

  const isRunning = runMode !== 'idle';

  return (
    <div className="min-h-screen lg:h-screen flex flex-col bg-[#0B0F17] text-slate-100 overflow-x-hidden lg:overflow-hidden">
      {/* Strict 3-Zone Top Navigation Bar */}
      <header className="h-14 shrink-0 px-5 border-b border-slate-800/90 bg-[#0D131F] flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <div className="font-display font-bold text-lg tracking-tight text-white whitespace-nowrap shrink-0">
          QuizReel Studio
        </div>

        {/* Zone 2: Clean Single-Line Navigation Links */}
        <nav
          aria-label="Workspace panels"
          className="flex items-center gap-6 text-sm font-medium"
        >
          <button
            type="button"
            onClick={() => setInspectorTab('editor')}
            className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              inspectorTab === 'editor'
                ? 'text-white border-b-2 border-blue-500'
                : 'text-slate-400 hover:text-slate-100'
            }`}
          >
            Slide Editor
          </button>
          <button
            type="button"
            onClick={() => setInspectorTab('style')}
            className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              inspectorTab === 'style'
                ? 'text-white border-b-2 border-blue-500'
                : 'text-slate-400 hover:text-slate-100'
            }`}
          >
            Style &amp; Timing
          </button>
          <button
            type="button"
            onClick={() => setInspectorTab('timeline')}
            className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              inspectorTab === 'timeline'
                ? 'text-white border-b-2 border-blue-500'
                : 'text-slate-400 hover:text-slate-100'
            }`}
          >
            Script
          </button>
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            disabled={isRunning}
            onClick={() => {
              setErrorMessage(null);
              setExportedVideo(null);
              setExportModalOpen(true);
            }}
            className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-50 rounded-lg inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {runMode === 'export' ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Exporting {exportProgress?.percent ?? 0}%
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5" />
                Export {(settings.exportFormat || 'mp4').toUpperCase()} ({(settings.exportResolution || '1080p').toUpperCase()})
              </>
            )}
          </button>
        </div>
      </header>

      {/* Main 3-Column Studio Workspace */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0">
        {/* Left: Slides Timeline Sidebar */}
        <SlideSidebar
          slides={slides}
          activeSlideId={activeSlide?.id ?? ''}
          isLocked={isRunning}
          onSelectSlide={(id) => {
            setActiveSlideId(id);
            setInspectorTab('editor');
          }}
          onAddSlide={handleAddSlide}
          onDuplicateSlide={handleDuplicateSlide}
          onDeleteSlide={handleDeleteSlide}
          onMoveSlide={handleMoveSlide}
        />

        {/* Center: Live Video Canvas Stage */}
        <main className="flex-1 min-w-0 flex flex-col bg-[#090D16] relative">
          {/* Quiet Stage Sub-bar */}
          <div className="px-5 py-2.5 border-b border-slate-800/70 flex items-center justify-between gap-4 text-xs text-slate-400">
            <div className="flex items-center gap-2 font-mono tabular-nums truncate">
              <span>{settings.title}</span>
              <span aria-hidden="true">·</span>
              <span>{settings.aspectRatio}</span>
              <span aria-hidden="true">·</span>
              <span>
                Slide {activeSlideIndex + 1}/{slides.length}
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={isRunning}
                onClick={() =>
                  setSettings((prev) => ({
                    ...prev,
                    aspectRatio: prev.aspectRatio === '9:16' ? '16:9' : '9:16',
                  }))
                }
                className="text-slate-300 hover:text-white transition-colors whitespace-nowrap cursor-pointer disabled:opacity-40"
              >
                Switch to {settings.aspectRatio === '9:16' ? '16:9' : '9:16'}
              </button>
            </div>
          </div>

          {/* Error Notice */}
          {errorMessage && (
            <div className="mx-5 mt-3 px-3.5 py-2.5 rounded-lg bg-red-950/60 border border-red-800/80 text-xs text-red-200 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-start gap-2 min-w-0 flex-1">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                <span className="leading-relaxed">{errorMessage}</span>
              </div>
              <button
                type="button"
                onClick={() => setErrorMessage(null)}
                className="text-red-300 hover:text-white cursor-pointer shrink-0"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Video Frame Stage */}
          <div className="flex-1 min-h-[380px] flex items-center justify-center p-5 overflow-hidden">
            <div
              className={`relative flex items-center justify-center rounded-xl overflow-hidden border border-slate-800/90 shadow-2xl bg-black ${
                settings.aspectRatio === '9:16'
                  ? 'h-full max-h-[680px] aspect-[9/16]'
                  : 'w-full max-w-[820px] aspect-[16/9]'
              }`}
            >
              <canvas
                ref={canvasRef}
                className="w-full h-full block object-contain"
              />
            </div>
          </div>

          {/* Stage Transport Controls */}
          <div className="px-5 py-3.5 border-t border-slate-800/80 bg-[#0D131F] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              {!isRunning ? (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      activeSlide && void startPlayback([activeSlide], false)
                    }
                    className="px-3.5 py-2 text-xs font-medium text-slate-100 bg-slate-800 hover:bg-slate-700 border border-slate-700/80 rounded-lg inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 text-blue-400" />
                    Preview Slide
                  </button>

                  <button
                    type="button"
                    onClick={() => void startPlayback(slides, true)}
                    className="px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 rounded-lg inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Film className="w-3.5 h-3.5" />
                    Play Full Video ({slides.length})
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={handleStop}
                  className="px-4 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-500 rounded-lg inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Square className="w-3.5 h-3.5 fill-current" />
                  Stop {runMode === 'export' ? 'Export' : 'Playback'}
                </button>
              )}
            </div>

            {/* Quiet Real Playback Progress Text */}
            <div className="text-xs text-slate-400 font-mono tabular-nums truncate max-w-md">
              {progressEvent ? (
                <span className="inline-flex items-center gap-2 text-slate-200">
                  {progressEvent.stage === 'preparing' && (
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-400 shrink-0" />
                  )}
                  <span className="truncate">{progressEvent.label}</span>
                </span>
              ) : (
                <span>
                  SFX: {settings.soundEffects ? 'On' : 'Off'} ·{' '}
                  {activeSlide?.countdownSeconds ?? 5}s countdown
                </span>
              )}
            </div>
          </div>
        </main>

        {/* Right: Inspector Panel */}
        <section className="w-full lg:w-[420px] xl:w-[448px] shrink-0 border-t lg:border-t-0 lg:border-l border-slate-800/90 bg-[#0E1420] flex flex-col min-h-0">
          {inspectorTab === 'editor' && activeSlide && (
            <SlideEditorPanel
              slide={activeSlide}
              slideIndex={activeSlideIndex}
              totalSlides={slides.length}
              isLocked={isRunning}
              defaultOptionDuration={settings.optionDuration}
              statementInputRef={statementInputRef}
              onChangeSlide={handleUpdateSlide}
              onDoneSlide={handleDoneSlide}
              onDoneAndNext={handleDoneAndNext}
            />
          )}

          {inspectorTab === 'style' && (
            <StyleVoicePanel
              settings={settings}
              isLocked={isRunning}
              onChangeSettings={(patch) =>
                setSettings((prev) => ({ ...prev, ...patch }))
              }
              onApplyDefaultsToAllSlides={handleApplyDefaultsToAllSlides}
            />
          )}

          {inspectorTab === 'timeline' && (
            <ScriptOverviewPanel
              slides={slides}
              settings={settings}
              isLocked={isRunning}
              onSelectSlide={(id) => {
                setActiveSlideId(id);
                setInspectorTab('editor');
              }}
              onUpdateSlide={handleUpdateSlide}
              onResetSample={handleResetDemo}
            />
          )}
        </section>
      </div>

      {/* Fast Export Configuration, Progress & Download Modal */}
      {exportModalOpen && (
        <ExportModal
          settings={settings}
          totalSlides={slides.length}
          estimatedDurationSec={estimatedDurationSec}
          isExporting={runMode === 'export'}
          exportProgress={exportProgress}
          exportedVideo={exportedVideo}
          errorMessage={errorMessage}
          onChangeSettings={(patch) =>
            setSettings((prev) => ({ ...prev, ...patch }))
          }
          onStartExport={() => void startFastExport()}
          onCancelExport={handleStop}
          onExportAnother={() => {
            if (exportedVideo?.url) {
              URL.revokeObjectURL(exportedVideo.url);
            }
            setExportedVideo(null);
            setErrorMessage(null);
          }}
          onClose={() => {
            if (runMode !== 'export') {
              setExportModalOpen(false);
            }
          }}
        />
      )}
    </div>
  );
}
