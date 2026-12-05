import {
  CheckCircle2,
  Download,
  Film,
  Loader2,
  Monitor,
  RefreshCw,
  Smartphone,
  Square,
  X,
  Zap,
} from 'lucide-react';
import { getExportDimensions } from '../lib/canvasRenderer';
import {
  ExportProgressInfo,
  FastExportResult,
} from '../lib/fastExporter';
import {
  ExportFormat,
  ExportFps,
  ExportResolution,
  ProjectSettings,
} from '../types/quiz';

export interface ExportedVideoState {
  url: string;
  filename: string;
  result: FastExportResult;
}

interface ExportModalProps {
  settings: ProjectSettings;
  totalSlides: number;
  estimatedDurationSec: number;
  isExporting: boolean;
  exportProgress: ExportProgressInfo | null;
  exportedVideo: ExportedVideoState | null;
  errorMessage: string | null;
  onChangeSettings: (patch: Partial<ProjectSettings>) => void;
  onStartExport: () => void;
  onCancelExport: () => void;
  onExportAnother: () => void;
  onClose: () => void;
}

const FORMAT_OPTIONS: Array<{
  id: ExportFormat;
  title: string;
  ext: string;
  desc: string;
}> = [
  {
    id: 'mp4',
    title: 'MP4',
    ext: '.mp4',
    desc: 'H.264 + AAC · Universal (YouTube, Reels, TikTok, WhatsApp)',
  },
  {
    id: 'mov',
    title: 'MOV',
    ext: '.mov',
    desc: 'QuickTime H.264 · CapCut, Premiere, Final Cut, iOS',
  },
  {
    id: 'webm',
    title: 'WebM',
    ext: '.webm',
    desc: 'VP9 + Opus · Compact high-efficiency web video',
  },
];

const RESOLUTION_OPTIONS: Array<{
  id: ExportResolution;
  title: string;
  tag: string;
}> = [
  { id: '720p', title: '720p HD', tag: 'Fastest' },
  { id: '1080p', title: '1080p Full HD', tag: 'Recommended' },
  { id: '1440p', title: '1440p 2K', tag: 'High Detail' },
  { id: '4k', title: '4K Ultra HD', tag: 'Maximum Clarity' },
];

function formatFileSize(bytes: number): string {
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(0)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function ExportModal({
  settings,
  totalSlides,
  estimatedDurationSec,
  isExporting,
  exportProgress,
  exportedVideo,
  errorMessage,
  onChangeSettings,
  onStartExport,
  onCancelExport,
  onExportAnother,
  onClose,
}: ExportModalProps) {
  const { width, height } = getExportDimensions(
    settings.aspectRatio,
    settings.exportResolution,
  );

  const handleDownloadAgain = () => {
    if (!exportedVideo) return;
    const link = document.createElement('a');
    link.href = exportedVideo.url;
    link.download = exportedVideo.filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-modal-title"
    >
      <div className="w-full max-w-2xl bg-[#111827] border border-slate-800 rounded-xl overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between gap-4">
          <div>
            <h3
              id="export-modal-title"
              className="text-base font-semibold text-white font-display flex items-center gap-2"
            >
              {exportedVideo ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>Video Exported &amp; Ready</span>
                </>
              ) : isExporting ? (
                <>
                  <Loader2 className="w-4 h-4 text-blue-400 animate-spin" />
                  <span>Fast Encoding in Progress</span>
                </>
              ) : (
                <>
                  <Zap className="w-4 h-4 text-blue-400" />
                  <span>Fast Video Export</span>
                </>
              )}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5 font-mono tabular-nums">
              {exportedVideo
                ? `${exportedVideo.filename} · ${exportedVideo.result.width}×${exportedVideo.result.height} · ${formatFileSize(exportedVideo.result.sizeBytes)}`
                : `${totalSlides} slides · ${estimatedDurationSec.toFixed(1)}s duration · ${width} × ${height}`}
            </p>
          </div>

          <button
            type="button"
            disabled={isExporting}
            onClick={onClose}
            aria-label="Close export dialog"
            className="p-2 text-slate-400 hover:text-white disabled:opacity-40 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        {exportedVideo ? (
          <>
            <div className="p-5 bg-[#090D16] flex flex-col items-center justify-center gap-3">
              <video
                src={exportedVideo.url}
                controls
                playsInline
                className={`rounded-lg border border-slate-800 bg-black ${
                  settings.aspectRatio === '9:16'
                    ? 'max-h-[50vh] w-auto'
                    : 'w-full max-h-[48vh]'
                }`}
              />
              <div className="w-full flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 font-mono tabular-nums px-1">
                <span>
                  Format: .{exportedVideo.result.extension.toUpperCase()} ·{' '}
                  {exportedVideo.result.width}×{exportedVideo.result.height} @{' '}
                  {exportedVideo.result.fps} FPS
                </span>
                <span className="text-emerald-400">
                  Exported in {exportedVideo.result.exportElapsedSec.toFixed(1)}s ·{' '}
                  {formatFileSize(exportedVideo.result.sizeBytes)}
                </span>
              </div>
            </div>

            <div className="px-5 py-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={onExportAnother}
                className="px-3.5 py-2 text-xs font-medium text-slate-200 hover:text-white bg-slate-800 hover:bg-slate-700 border border-slate-700/80 rounded-lg inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Export Different Format / Quality
              </button>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={handleDownloadAgain}
                  className="px-4 py-2 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-500 rounded-lg inline-flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  Download (.{exportedVideo.result.extension})
                </button>
              </div>
            </div>
          </>
        ) : isExporting ? (
          <>
            <div className="p-6 space-y-5 bg-[#0B101B]">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-200 font-medium">
                    {exportProgress?.label ?? 'Initializing fast encoder...'}
                  </span>
                  <span className="font-mono tabular-nums text-blue-400 font-semibold">
                    {exportProgress?.percent ?? 0}%
                  </span>
                </div>
                <div className="w-full h-3 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-blue-500 transition-all duration-150"
                    style={{ width: `${exportProgress?.percent ?? 4}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 text-xs font-mono tabular-nums">
                <div className="p-3 rounded-lg bg-[#121A2B] border border-slate-800">
                  <div className="text-[11px] text-slate-400 font-sans">
                    Frames Encoded
                  </div>
                  <div className="text-sm text-slate-100 mt-1">
                    {exportProgress?.currentFrame ?? 0} /{' '}
                    {exportProgress?.totalFrames ?? '—'}
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-[#121A2B] border border-slate-800">
                  <div className="text-[11px] text-slate-400 font-sans">
                    Encoding Speed
                  </div>
                  <div className="text-sm text-emerald-400 mt-1">
                    {exportProgress && exportProgress.speedMultiplier > 0
                      ? `${exportProgress.speedMultiplier.toFixed(1)}× realtime`
                      : 'Starting...'}
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-[#121A2B] border border-slate-800">
                  <div className="text-[11px] text-slate-400 font-sans">
                    Elapsed Time
                  </div>
                  <div className="text-sm text-slate-100 mt-1">
                    {(exportProgress?.elapsedSec ?? 0).toFixed(1)}s
                  </div>
                </div>
              </div>

              <p className="text-xs text-slate-400">
                Rendering natively at {width} × {height} ({settings.exportFormat.toUpperCase()}) with hardware-accelerated offline encoding. Your file will download automatically when complete.
              </p>
            </div>

            <div className="px-5 py-4 border-t border-slate-800 flex items-center justify-end">
              <button
                type="button"
                onClick={onCancelExport}
                className="px-4 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-500 rounded-lg inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
                Cancel Export
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="p-5 space-y-5 bg-[#0B101B]">
              {errorMessage && (
                <div className="p-3 rounded-lg bg-red-950/60 border border-red-800/80 text-xs text-red-200 leading-relaxed">
                  {errorMessage}
                </div>
              )}

              {/* File Format Selection */}
              <div className="space-y-2">
                <span className="text-xs font-medium text-slate-300">
                  Video File Format
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {FORMAT_OPTIONS.map((fmt) => {
                    const active = settings.exportFormat === fmt.id;
                    return (
                      <button
                        key={fmt.id}
                        type="button"
                        onClick={() => onChangeSettings({ exportFormat: fmt.id })}
                        className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                          active
                            ? 'bg-blue-600/15 border-blue-500 text-white'
                            : 'bg-[#121A2B] border-slate-800 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-display font-bold text-sm">
                            {fmt.title}
                          </span>
                          <span className="font-mono text-xs text-blue-400">
                            {fmt.ext}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 mt-1 leading-snug">
                          {fmt.desc}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Resolution / Quality Selection */}
              <div className="space-y-2">
                <span className="text-xs font-medium text-slate-300">
                  Resolution &amp; Clarity
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {RESOLUTION_OPTIONS.map((res) => {
                    const active = settings.exportResolution === res.id;
                    const dims = getExportDimensions(settings.aspectRatio, res.id);
                    return (
                      <button
                        key={res.id}
                        type="button"
                        onClick={() =>
                          onChangeSettings({ exportResolution: res.id })
                        }
                        className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                          active
                            ? 'bg-blue-600/15 border-blue-500 text-white'
                            : 'bg-[#121A2B] border-slate-800 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        <div className="font-semibold text-xs">{res.title}</div>
                        <div className="font-mono tabular-nums text-[11px] text-slate-400 mt-1">
                          {dims.width}×{dims.height}
                        </div>
                        <div className="text-[10px] text-blue-400/90 mt-1">
                          {res.tag}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Aspect Ratio & Frame Rate Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-2">
                  <span className="text-xs font-medium text-slate-300">
                    Orientation
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => onChangeSettings({ aspectRatio: '9:16' })}
                      className={`py-2 px-3 rounded-lg border text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                        settings.aspectRatio === '9:16'
                          ? 'bg-blue-600/15 border-blue-500 text-white'
                          : 'bg-[#121A2B] border-slate-800 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <Smartphone className="w-3.5 h-3.5 text-blue-400" />
                      9:16 Vertical
                    </button>
                    <button
                      type="button"
                      onClick={() => onChangeSettings({ aspectRatio: '16:9' })}
                      className={`py-2 px-3 rounded-lg border text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                        settings.aspectRatio === '16:9'
                          ? 'bg-blue-600/15 border-blue-500 text-white'
                          : 'bg-[#121A2B] border-slate-800 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <Monitor className="w-3.5 h-3.5 text-blue-400" />
                      16:9 Landscape
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-xs font-medium text-slate-300">
                    Frame Rate
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    {([30, 60] as ExportFps[]).map((fps) => (
                      <button
                        key={fps}
                        type="button"
                        onClick={() => onChangeSettings({ exportFps: fps })}
                        className={`py-2 px-3 rounded-lg border text-xs font-mono tabular-nums transition-colors cursor-pointer ${
                          settings.exportFps === fps
                            ? 'bg-blue-600/15 border-blue-500 text-white font-semibold'
                            : 'bg-[#121A2B] border-slate-800 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        {fps} FPS {fps === 30 ? '· Faster' : '· Smooth'}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="px-5 py-4 border-t border-slate-800 flex items-center justify-between gap-3">
              <span className="text-xs text-slate-400 flex items-center gap-1.5">
                <Film className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                Offline GPU encoding — much faster than real-time
              </span>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={onStartExport}
                  className="px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg inline-flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  Export {settings.exportResolution.toUpperCase()} (.{settings.exportFormat})
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
