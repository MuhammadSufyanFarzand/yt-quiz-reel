import { ArrowDown, ArrowUp, Copy, Plus, Trash2 } from 'lucide-react';
import { QuizSlide } from '../types/quiz';

interface SlideSidebarProps {
  slides: QuizSlide[];
  activeSlideId: string;
  isLocked: boolean;
  onSelectSlide: (id: string) => void;
  onAddSlide: () => void;
  onDuplicateSlide: (id: string) => void;
  onDeleteSlide: (id: string) => void;
  onMoveSlide: (id: string, direction: 'up' | 'down') => void;
}

export function SlideSidebar({
  slides,
  activeSlideId,
  isLocked,
  onSelectSlide,
  onAddSlide,
  onDuplicateSlide,
  onDeleteSlide,
  onMoveSlide,
}: SlideSidebarProps) {
  return (
    <aside className="w-full lg:w-[276px] shrink-0 border-b lg:border-b-0 lg:border-r border-slate-800/90 bg-[#0E1420] flex flex-col max-h-[260px] lg:max-h-none">
      <div className="px-4 py-3.5 border-b border-slate-800/80 flex items-center justify-between gap-2">
        <div className="flex items-baseline gap-2 min-w-0">
          <h2 className="text-sm font-semibold text-slate-100 whitespace-nowrap">
            Slides
          </h2>
          <span className="text-xs text-slate-400 font-mono tabular-nums whitespace-nowrap">
            {slides.length} {slides.length === 1 ? 'question' : 'questions'}
          </span>
        </div>

        <button
          type="button"
          onClick={onAddSlide}
          disabled={isLocked}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-40 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          Add
        </button>
      </div>

      <div className="flex-1 overflow-y-auto divide-y divide-slate-800/70">
        {slides.map((slide, idx) => {
          const isActive = slide.id === activeSlideId;
          const imageCount = slide.options.filter((o) => Boolean(o.imageUrl)).length;
          const videoCount = slide.options.filter((o) => Boolean(o.videoUrl)).length;
          const indexLabel = String(idx + 1).padStart(2, '0');

          return (
            <div
              key={slide.id}
              className={`group relative px-4 py-3 transition-colors ${
                isActive
                  ? 'bg-slate-800/80'
                  : 'hover:bg-slate-800/35'
              }`}
            >
              <button
                type="button"
                onClick={() => onSelectSlide(slide.id)}
                disabled={isLocked}
                className="w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-sm disabled:cursor-not-allowed cursor-pointer"
              >
                <div className="flex items-start gap-2.5">
                  <span
                    className={`font-mono text-xs tabular-nums pt-0.5 shrink-0 ${
                      isActive ? 'text-blue-400 font-semibold' : 'text-slate-500'
                    }`}
                  >
                    {indexLabel}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-sm leading-snug line-clamp-2 ${
                        isActive
                          ? 'text-white font-medium'
                          : 'text-slate-300'
                      }`}
                    >
                      {slide.statement.trim() || 'Untitled question'}
                    </p>
                    <div className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-400 font-mono tabular-nums">
                      <span>Ans {slide.correctKey}</span>
                      <span aria-hidden="true">·</span>
                      <span>{slide.countdownSeconds}s</span>
                      {imageCount > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{imageCount} img</span>
                        </>
                      )}
                      {videoCount > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{videoCount} vid</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </button>

              {!isLocked && (
                <div className="mt-2 pl-6 flex items-center gap-1 opacity-70 group-hover:opacity-100 transition-opacity">
                  <button
                    type="button"
                    onClick={() => onMoveSlide(slide.id, 'up')}
                    disabled={idx === 0}
                    title="Move up"
                    aria-label={`Move slide ${idx + 1} up`}
                    className="p-1 text-slate-400 hover:text-slate-100 disabled:opacity-25 rounded hover:bg-slate-700/60 transition-colors cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onMoveSlide(slide.id, 'down')}
                    disabled={idx === slides.length - 1}
                    title="Move down"
                    aria-label={`Move slide ${idx + 1} down`}
                    className="p-1 text-slate-400 hover:text-slate-100 disabled:opacity-25 rounded hover:bg-slate-700/60 transition-colors cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDuplicateSlide(slide.id)}
                    title="Duplicate slide"
                    aria-label={`Duplicate slide ${idx + 1}`}
                    className="p-1 text-slate-400 hover:text-slate-100 rounded hover:bg-slate-700/60 transition-colors cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteSlide(slide.id)}
                    disabled={slides.length <= 1}
                    title="Delete slide"
                    aria-label={`Delete slide ${idx + 1}`}
                    className="p-1 ml-auto text-slate-400 hover:text-red-400 disabled:opacity-25 rounded hover:bg-slate-700/60 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="p-3.5 border-t border-slate-800/80">
        <button
          type="button"
          onClick={onAddSlide}
          disabled={isLocked}
          className="w-full py-2.5 px-4 text-sm font-medium text-slate-100 bg-slate-800/90 hover:bg-slate-700/90 border border-slate-700/80 disabled:opacity-40 rounded-lg inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
        >
          <Plus className="w-4 h-4 text-blue-400" />
          Add Next Question
        </button>
      </div>
    </aside>
  );
}
