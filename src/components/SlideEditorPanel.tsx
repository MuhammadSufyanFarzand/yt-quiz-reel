import React, { useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Clock,
  ImagePlus,
  Plus,
  Video,
  X,
} from 'lucide-react';
import {
  OptionKey,
  OPTION_KEYS,
  QuizOption,
  QuizSlide,
} from '../types/quiz';

interface SlideEditorPanelProps {
  slide: QuizSlide;
  slideIndex: number;
  totalSlides: number;
  isLocked: boolean;
  defaultOptionDuration: number;
  statementInputRef: React.RefObject<HTMLTextAreaElement | null>;
  onChangeSlide: (updated: QuizSlide) => void;
  onDoneSlide: () => void;
  onDoneAndNext: () => void;
}

const COUNTDOWN_PRESETS = [3, 4, 5, 7, 10];

function clampSeconds(raw: string, fallback: number, min = 0.5, max = 30): number {
  const num = Number(raw);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, Math.round(num * 2) / 2));
}

export function SlideEditorPanel({
  slide,
  slideIndex,
  totalSlides,
  isLocked,
  defaultOptionDuration,
  statementInputRef,
  onChangeSlide,
  onDoneSlide,
  onDoneAndNext,
}: SlideEditorPanelProps) {
  const [savedNotice, setSavedNotice] = useState(false);
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const videoInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const updateOption = (key: OptionKey, patch: Partial<QuizOption>) => {
    const nextOptions = slide.options.map((opt) =>
      opt.key === key ? { ...opt, ...patch } : opt,
    );
    onChangeSlide({ ...slide, options: nextOptions });
  };

  const handleOptionCountChange = (count: number) => {
    const desiredKeys = OPTION_KEYS.slice(0, count);
    const nextOptions: QuizOption[] = desiredKeys.map((key) => {
      const existing = slide.options.find((o) => o.key === key);
      return (
        existing ?? {
          key,
          text: '',
          showTextWithImage: true,
          durationSeconds: defaultOptionDuration,
        }
      );
    });
    const nextCorrect = desiredKeys.includes(slide.correctKey)
      ? slide.correctKey
      : 'A';
    onChangeSlide({
      ...slide,
      options: nextOptions,
      correctKey: nextCorrect,
    });
  };

  const handleImageUpload = (
    key: OptionKey,
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateOption(key, {
          imageUrl: reader.result,
          videoUrl: undefined,
        });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleVideoUpload = (
    key: OptionKey,
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    updateOption(key, {
      videoUrl: objectUrl,
      imageUrl: undefined,
    });
    e.target.value = '';
  };

  const handleDoneClick = () => {
    onDoneSlide();
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 1800);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto p-5 space-y-6">
        {/* Slide Header */}
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-100 font-display">
              Question {slideIndex + 1} of {totalSlides}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Default timing: 4s question · 2s each option · 5s timer. Edit any time below.
            </p>
          </div>
          {savedNotice && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400 whitespace-nowrap shrink-0">
              <CheckCircle2 className="w-4 h-4" />
              Saved
            </span>
          )}
        </div>

        {/* Statement Input + Per-Question Duration (Default 4s) */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="statement-input"
              className="text-xs font-medium text-slate-300"
            >
              Top Statement
            </label>
            <div className="inline-flex items-center gap-1.5 text-xs text-slate-400">
              <Clock className="w-3.5 h-3.5 text-blue-400" />
              <label htmlFor="statement-seconds" className="sr-only">
                Question display time in seconds
              </label>
              <input
                id="statement-seconds"
                type="number"
                min={0.5}
                max={30}
                step={0.5}
                disabled={isLocked}
                value={slide.statementSeconds}
                onChange={(e) =>
                  onChangeSlide({
                    ...slide,
                    statementSeconds: clampSeconds(e.target.value, 4),
                  })
                }
                className="w-14 h-7 rounded bg-[#141B29] border border-slate-700/80 px-2 text-right font-mono tabular-nums text-xs text-slate-100 focus:outline-none focus:border-blue-500"
              />
              <span className="font-mono text-slate-400">sec</span>
            </div>
          </div>

          <textarea
            id="statement-input"
            ref={statementInputRef}
            rows={3}
            disabled={isLocked}
            value={slide.statement}
            onChange={(e) =>
              onChangeSlide({ ...slide, statement: e.target.value })
            }
            placeholder="e.g. What is the capital of Pakistan?"
            className="w-full rounded-lg bg-[#141B29] border border-slate-700/80 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 resize-none disabled:opacity-60"
          />
        </div>

        {/* Options Header & Count Selector */}
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-300">
              Options, Timing &amp; Correct Answer
            </span>
            <div className="inline-flex items-center gap-1 p-0.5 bg-[#141B29] border border-slate-800 rounded-md">
              {[2, 3, 4].map((count) => (
                <button
                  key={count}
                  type="button"
                  disabled={isLocked}
                  onClick={() => handleOptionCountChange(count)}
                  className={`px-2 py-1 text-xs font-mono tabular-nums rounded transition-colors cursor-pointer ${
                    slide.options.length === count
                      ? 'bg-slate-700 text-white font-medium'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {count}
                </button>
              ))}
            </div>
          </div>

          {/* Options List (each with default 2s editable time) */}
          <div className="border border-slate-800/90 rounded-lg divide-y divide-slate-800/80 bg-[#121825]">
            {slide.options.map((opt) => {
              const isCorrect = slide.correctKey === opt.key;

              return (
                <div
                  key={opt.key}
                  className={`p-3.5 space-y-2.5 transition-colors ${
                    isCorrect ? 'bg-emerald-950/20' : ''
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {/* Correct Answer Selector */}
                    <button
                      type="button"
                      disabled={isLocked}
                      onClick={() =>
                        onChangeSlide({ ...slide, correctKey: opt.key })
                      }
                      title={`Mark Option ${opt.key} as correct answer`}
                      className={`h-9 px-2.5 rounded-md font-display font-bold text-sm inline-flex items-center gap-1.5 border transition-colors shrink-0 cursor-pointer ${
                        isCorrect
                          ? 'bg-emerald-600 border-emerald-500 text-white'
                          : 'bg-slate-800/90 border-slate-700 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      <span>{opt.key}</span>
                      {isCorrect && <Check className="w-3.5 h-3.5" />}
                    </button>

                    {/* Visible Option Text (also used in Voiceover Script) */}
                    <input
                      type="text"
                      disabled={isLocked}
                      value={opt.text}
                      onChange={(e) =>
                        updateOption(opt.key, { text: e.target.value })
                      }
                      placeholder={
                        (opt.imageUrl || opt.videoUrl) && !opt.showTextWithImage
                          ? `Option ${opt.key} name for script...`
                          : `Option ${opt.key} text...`
                      }
                      className="flex-1 min-w-0 h-9 rounded-md bg-[#0C111C] border border-slate-700/80 px-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
                    />

                    {/* Per-Option Time Control (default 2s) */}
                    <div
                      className="h-9 px-2 rounded-md bg-[#0C111C] border border-slate-700/80 inline-flex items-center gap-1 shrink-0"
                      title={`Time for Option ${opt.key} (seconds)`}
                    >
                      <input
                        type="number"
                        min={0.5}
                        max={20}
                        step={0.5}
                        disabled={isLocked}
                        aria-label={`Option ${opt.key} duration in seconds`}
                        value={opt.durationSeconds}
                        onChange={(e) =>
                          updateOption(opt.key, {
                            durationSeconds: clampSeconds(e.target.value, 2),
                          })
                        }
                        className="w-10 bg-transparent text-right font-mono tabular-nums text-xs text-slate-100 focus:outline-none"
                      />
                      <span className="text-[11px] font-mono text-slate-400">
                        s
                      </span>
                    </div>

                    {/* Upload Image Button */}
                    <input
                      ref={(el) => {
                        fileInputRefs.current[opt.key] = el;
                      }}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleImageUpload(opt.key, e)}
                    />
                    <button
                      type="button"
                      disabled={isLocked}
                      onClick={() => fileInputRefs.current[opt.key]?.click()}
                      title={
                        opt.imageUrl
                          ? `Replace 1:1 image for Option ${opt.key}`
                          : `Add 1:1 image for Option ${opt.key}`
                      }
                      className={`h-9 px-2 rounded-md border inline-flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                        opt.imageUrl
                          ? 'bg-blue-600/20 border-blue-500/70 text-blue-300'
                          : 'bg-slate-800/80 hover:bg-slate-700 border-slate-700/80 text-slate-300 hover:text-white'
                      }`}
                    >
                      <ImagePlus className="w-4 h-4" />
                    </button>

                    {/* Upload Muted 1:1 Video Clip Button */}
                    <input
                      ref={(el) => {
                        videoInputRefs.current[opt.key] = el;
                      }}
                      type="file"
                      accept="video/*"
                      className="hidden"
                      onChange={(e) => handleVideoUpload(opt.key, e)}
                    />
                    <button
                      type="button"
                      disabled={isLocked}
                      onClick={() => videoInputRefs.current[opt.key]?.click()}
                      title={
                        opt.videoUrl
                          ? `Replace 1:1 muted video clip for Option ${opt.key}`
                          : `Add 1:1 muted video clip for Option ${opt.key}`
                      }
                      className={`h-9 px-2 rounded-md border inline-flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                        opt.videoUrl
                          ? 'bg-blue-600/20 border-blue-500/70 text-blue-300'
                          : 'bg-slate-800/80 hover:bg-slate-700 border-slate-700/80 text-slate-300 hover:text-white'
                      }`}
                    >
                      <Video className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Image or 1:1 Muted Video Attachment Preview & Caption Toggle */}
                  {(opt.imageUrl || opt.videoUrl) && (
                    <div className="flex items-center gap-3 pt-1">
                      <div className="relative w-14 h-14 aspect-square rounded-md overflow-hidden border border-slate-700 bg-slate-900 shrink-0">
                        {opt.videoUrl ? (
                          <video
                            src={opt.videoUrl}
                            muted
                            loop
                            autoPlay
                            playsInline
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <img
                            src={opt.imageUrl}
                            alt={opt.text || `Option ${opt.key}`}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        )}
                        <button
                          type="button"
                          disabled={isLocked}
                          onClick={() =>
                            updateOption(opt.key, {
                              imageUrl: undefined,
                              videoUrl: undefined,
                            })
                          }
                          title="Remove media"
                          aria-label={`Remove Option ${opt.key} media`}
                          className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full bg-slate-950/85 text-slate-200 hover:text-red-400 flex items-center justify-center cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>

                      <div className="space-y-1">
                        <div className="text-[11px] font-mono text-slate-400">
                          {opt.videoUrl
                            ? '1:1 video clip · muted (no voice)'
                            : '1:1 image'}
                        </div>
                        <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            disabled={isLocked}
                            checked={opt.showTextWithImage}
                            onChange={(e) =>
                              updateOption(opt.key, {
                                showTextWithImage: e.target.checked,
                              })
                            }
                            className="rounded border-slate-600 bg-slate-900 text-blue-600 focus:ring-blue-500"
                          />
                          Show text caption over {opt.videoUrl ? 'video' : 'image'}
                        </label>
                      </div>
                    </div>
                  )}

                  {/* Correct Answer Status Row */}
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-500 font-mono tabular-nums">
                      Changes after {opt.durationSeconds}s
                    </span>
                    {isCorrect ? (
                      <span className="text-emerald-400 font-medium whitespace-nowrap">
                        Correct answer
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={isLocked}
                        onClick={() =>
                          onChangeSlide({ ...slide, correctKey: opt.key })
                        }
                        className="text-slate-500 hover:text-slate-200 whitespace-nowrap cursor-pointer"
                      >
                        Set as correct
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Countdown Timer & Answer Reveal Controls */}
        <div className="space-y-3">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-300">
                Countdown Timer
              </span>
              <span className="text-xs font-mono tabular-nums text-slate-400">
                {slide.countdownSeconds} seconds
              </span>
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {COUNTDOWN_PRESETS.map((sec) => (
                <button
                  key={sec}
                  type="button"
                  disabled={isLocked}
                  onClick={() =>
                    onChangeSlide({ ...slide, countdownSeconds: sec })
                  }
                  className={`py-2 text-xs font-mono tabular-nums rounded-md border transition-colors cursor-pointer ${
                    slide.countdownSeconds === sec
                      ? 'bg-blue-600/20 border-blue-500 text-blue-300 font-semibold'
                      : 'bg-[#141B29] border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  {sec}s
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <label
              htmlFor="reveal-seconds"
              className="text-xs font-medium text-slate-300"
            >
              Correct Answer Reveal Hold
            </label>
            <div className="inline-flex items-center gap-1.5 text-xs text-slate-400">
              <input
                id="reveal-seconds"
                type="number"
                min={0.5}
                max={15}
                step={0.5}
                disabled={isLocked}
                value={slide.revealSeconds}
                onChange={(e) =>
                  onChangeSlide({
                    ...slide,
                    revealSeconds: clampSeconds(e.target.value, 2, 0.5, 15),
                  })
                }
                className="w-14 h-7 rounded bg-[#141B29] border border-slate-700/80 px-2 text-right font-mono tabular-nums text-xs text-slate-100 focus:outline-none focus:border-blue-500"
              />
              <span className="font-mono text-slate-400">sec</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Done & Add Next Workflow Bar */}
      <div className="p-4 border-t border-slate-800/90 bg-[#0E1420] flex items-center gap-2.5">
        <button
          type="button"
          onClick={handleDoneClick}
          disabled={isLocked}
          className="flex-1 py-2.5 px-4 text-sm font-medium text-slate-100 bg-slate-800 hover:bg-slate-700 border border-slate-700/80 disabled:opacity-40 rounded-lg inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
        >
          <Check className="w-4 h-4 text-emerald-400" />
          Done
        </button>

        <button
          type="button"
          onClick={onDoneAndNext}
          disabled={isLocked}
          className="flex-[1.35] py-2.5 px-4 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-40 rounded-lg inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Done &amp; Next Question
        </button>
      </div>
    </div>
  );
}
