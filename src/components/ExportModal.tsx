import { Download, X } from 'lucide-react';

interface ExportModalProps {
  videoUrl: string;
  filename: string;
  aspectRatio: '9:16' | '16:9';
  onClose: () => void;
}

export function ExportModal({
  videoUrl,
  filename,
  aspectRatio,
  onClose,
}: ExportModalProps) {
  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = videoUrl;
    link.download = filename;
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
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between gap-4">
          <div>
            <h3
              id="export-modal-title"
              className="text-base font-semibold text-white font-display"
            >
              Your Quiz Video Is Ready
            </h3>
            <p className="text-xs text-slate-400 mt-0.5 font-mono">
              {filename}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close export modal"
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 bg-[#090D16] flex items-center justify-center">
          <video
            src={videoUrl}
            controls
            playsInline
            className={`rounded-lg border border-slate-800 bg-black ${
              aspectRatio === '9:16'
                ? 'max-h-[58vh] w-auto'
                : 'w-full max-h-[52vh]'
            }`}
          />
        </div>

        <div className="px-5 py-4 border-t border-slate-800 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
          >
            Close
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="px-4 py-2 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-500 rounded-lg inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Download Video (.webm)
          </button>
        </div>
      </div>
    </div>
  );
}
