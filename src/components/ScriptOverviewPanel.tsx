import { useMemo, useState } from 'react';
import { Check, Copy, Download, RotateCcw } from 'lucide-react';
import { OptionKey, ProjectSettings, QuizSlide } from '../types/quiz';

type ScriptFormat = 'pauses' | 'clean' | 'timed';

interface ScriptOverviewPanelProps {
  slides: QuizSlide[];
  settings: ProjectSettings;
  isLocked: boolean;
  onSelectSlide: (id: string) => void;
  onUpdateSlide: (updated: QuizSlide) => void;
  onResetSample: () => void;
}

function formatTimestamp(totalSec: number): string {
  const safe = Math.max(0, totalSec);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  const whole = Math.floor(secs);
  const tenths = Math.floor((secs - whole) * 10);
  const mm = String(mins).padStart(2, '0');
  const ss = String(whole).padStart(2, '0');
  return `${mm}:${ss}.${tenths}`;
}

function clampSeconds(raw: string, fallback: number, min = 0.5, max = 30): number {
  const num = Number(raw);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, Math.round(num * 2) / 2));
}

function ensureSentenceEnding(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return '';
  if (/[.!?؟۔]$/.test(trimmed)) return trimmed;
  return `${trimmed}.`;
}

function buildSlideVoiceLines(
  slide: QuizSlide,
  slideIdx: number,
  options: {
    includeOptionPrefix: boolean;
    includeAnswerLine: boolean;
    includeQuestionNumber: boolean;
  },
) {
  const rawStatement = slide.statement.trim() || `Question ${slideIdx + 1}`;
  const statementLine = options.includeQuestionNumber
    ? `Question ${slideIdx + 1}. ${rawStatement}`
    : rawStatement;

  const optionLines = slide.options.map((opt) => {
    const label = opt.text.trim();
    if (options.includeOptionPrefix) {
      return label
        ? ensureSentenceEnding(`Option ${opt.key}, ${label}`)
        : `Option ${opt.key}.`;
    }
    return label ? ensureSentenceEnding(label) : `Option ${opt.key}.`;
  });

  const correctOpt = slide.options.find((o) => o.key === slide.correctKey);
  const correctText = correctOpt?.text.trim() || '';
  const answerLine = options.includeAnswerLine
    ? correctText
      ? ensureSentenceEnding(
          `The correct answer is Option ${slide.correctKey}, ${correctText}`,
        )
      : `The correct answer is Option ${slide.correctKey}.`
    : null;

  return { statementLine, optionLines, answerLine };
}

export function ScriptOverviewPanel({
  slides,
  settings,
  isLocked,
  onSelectSlide,
  onUpdateSlide,
  onResetSample,
}: ScriptOverviewPanelProps) {
  const [format, setFormat] = useState<ScriptFormat>('pauses');
  const [includeOptionPrefix, setIncludeOptionPrefix] = useState(true);
  const [includeAnswerLine, setIncludeAnswerLine] = useState(true);
  const [includeQuestionNumber, setIncludeQuestionNumber] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const slideTimings = useMemo(() => {
    let cursor = 0;
    return slides.map((slide, idx) => {
      const slideStart = cursor;
      const statementSec = slide.statementSeconds || settings.statementDuration || 4;
      const revealSec = slide.revealSeconds || settings.revealDuration || 2;
      const statementStart = cursor + 0.26;

      let optCursor = statementStart + statementSec;
      const optionStarts: number[] = [];
      const optionDurations: number[] = [];
      for (const opt of slide.options) {
        optionStarts.push(optCursor);
        const dur = opt.durationSeconds || settings.optionDuration || 2;
        optionDurations.push(dur);
        optCursor += dur;
      }

      const timerStart = optCursor;
      const revealStart = timerStart + slide.countdownSeconds;
      const transitionDur = idx < slides.length - 1 ? 0.28 : 0.4;
      const slideEnd = revealStart + revealSec + transitionDur;
      cursor = slideEnd;

      const lines = buildSlideVoiceLines(slide, idx, {
        includeOptionPrefix,
        includeAnswerLine,
        includeQuestionNumber,
      });

      return {
        slide,
        idx,
        slideStart,
        statementStart,
        statementSec,
        optionStarts,
        optionDurations,
        timerStart,
        revealStart,
        revealSec,
        slideEnd,
        lines,
      };
    });
  }, [
    slides,
    settings,
    includeOptionPrefix,
    includeAnswerLine,
    includeQuestionNumber,
  ]);

  const totalSeconds =
    slideTimings.length > 0
      ? slideTimings[slideTimings.length - 1].slideEnd
      : 0;

  const formatSingleSlideText = (
    item: (typeof slideTimings)[number],
    mode: ScriptFormat,
  ): string => {
    const { lines, slide, statementSec, optionDurations } = item;

    if (mode === 'clean') {
      const parts = [lines.statementLine, ...lines.optionLines];
      if (lines.answerLine) {
        parts.push('', lines.answerLine);
      }
      return parts.join('\n');
    }

    if (mode === 'pauses') {
      const parts: string[] = [
        `${lines.statementLine}`,
        `[wait ${statementSec}s]`,
      ];
      lines.optionLines.forEach((line, oIdx) => {
        parts.push(`${line} [wait ${optionDurations[oIdx]}s]`);
      });
      parts.push(`[countdown ${slide.countdownSeconds}s]`);
      if (lines.answerLine) {
        parts.push(`${lines.answerLine} [wait ${item.revealSec}s]`);
      }
      return parts.join('\n');
    }

    // 'timed' cue sheet matching exact video timestamps
    const timedLines: string[] = [
      `--- Slide ${item.idx + 1} (${formatTimestamp(item.slideStart)} – ${formatTimestamp(item.slideEnd)}) ---`,
      `[${formatTimestamp(item.statementStart)}] (${statementSec}s) ${lines.statementLine}`,
      ...lines.optionLines.map(
        (line, oIdx) =>
          `[${formatTimestamp(item.optionStarts[oIdx])}] (${optionDurations[oIdx]}s) ${line}`,
      ),
      `[${formatTimestamp(item.timerStart)}] (${slide.countdownSeconds}s countdown timer)`,
    ];
    if (lines.answerLine) {
      timedLines.push(
        `[${formatTimestamp(item.revealStart)}] (${item.revealSec}s) ${lines.answerLine}`,
      );
    }
    return timedLines.join('\n');
  };

  const fullScriptText = useMemo(() => {
    return slideTimings
      .map((item) => formatSingleSlideText(item, format))
      .join('\n\n');
  }, [slideTimings, format]);

  const copyToClipboard = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedKey(key);
    window.setTimeout(() => {
      setCopiedKey((curr) => (curr === key ? null : curr));
    }, 1800);
  };

  const handleDownloadTxt = () => {
    const slug = (settings.title || 'quiz-script')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const blob = new Blob([fullScriptText], {
      type: 'text/plain;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${slug || 'quiz-script'}-voiceover.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const updateOptionTime = (
    slide: QuizSlide,
    optKey: OptionKey,
    seconds: number,
  ) => {
    onUpdateSlide({
      ...slide,
      options: slide.options.map((o) =>
        o.key === optKey ? { ...o, durationSeconds: seconds } : o,
      ),
    });
  };

  const minutes = Math.floor(totalSeconds / 60);
  const seconds = Math.round(totalSeconds % 60);

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto p-5 space-y-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-100 font-display">
              Voiceover Script &amp; Timing
            </h2>
            <p className="text-xs text-slate-400 mt-0.5 font-mono tabular-nums">
              {slides.length} {slides.length === 1 ? 'slide' : 'slides'} ·{' '}
              {minutes > 0 ? `${minutes}m ${seconds}s` : `${seconds}s`} total
            </p>
          </div>

          <button
            type="button"
            disabled={isLocked}
            onClick={onResetSample}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 border border-slate-700/80 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Load Demo
          </button>
        </div>

        {/* Script Format Selector */}
        <div className="space-y-2">
          <span className="text-xs font-medium text-slate-300">
            Copy Format (for AI Voiceover Tools)
          </span>
          <div className="grid grid-cols-3 gap-1 p-1 bg-[#141B29] border border-slate-800 rounded-lg">
            <button
              type="button"
              onClick={() => setFormat('pauses')}
              className={`py-1.5 px-2 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                format === 'pauses'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              With Timings
            </button>
            <button
              type="button"
              onClick={() => setFormat('clean')}
              className={`py-1.5 px-2 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                format === 'clean'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Clean Text
            </button>
            <button
              type="button"
              onClick={() => setFormat('timed')}
              className={`py-1.5 px-2 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                format === 'timed'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Timed Cues
            </button>
          </div>
        </div>

        {/* Script Options */}
        <div className="space-y-2 text-xs text-slate-300">
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={includeOptionPrefix}
              onChange={(e) => setIncludeOptionPrefix(e.target.checked)}
              className="rounded border-slate-600 bg-slate-900 text-blue-600 focus:ring-blue-500"
            />
            <span>Include “Option A, Option B...” before each choice</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={includeAnswerLine}
              onChange={(e) => setIncludeAnswerLine(e.target.checked)}
              className="rounded border-slate-600 bg-slate-900 text-blue-600 focus:ring-blue-500"
            />
            <span>Include “The correct answer is...” line</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={includeQuestionNumber}
              onChange={(e) => setIncludeQuestionNumber(e.target.checked)}
              className="rounded border-slate-600 bg-slate-900 text-blue-600 focus:ring-blue-500"
            />
            <span>Start each slide with “Question 1.”, “Question 2.”</span>
          </label>
        </div>

        {/* Slide-by-Slide Script with Inline Editable Times per Line */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-300">
              Script Lines &amp; Per-Line Timing
            </span>
            <span className="text-[11px] font-mono text-slate-400">
              Edit seconds directly
            </span>
          </div>

          <div className="border border-slate-800/90 rounded-lg divide-y divide-slate-800/80 bg-[#121825]">
            {slideTimings.map((item) => {
              const singleText = formatSingleSlideText(item, format);
              const isCopied = copiedKey === item.slide.id;

              return (
                <div key={item.slide.id} className="p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectSlide(item.slide.id)}
                      className="text-xs font-semibold text-blue-400 hover:text-blue-300 font-mono tabular-nums cursor-pointer"
                    >
                      SLIDE {String(item.idx + 1).padStart(2, '0')} ·{' '}
                      {formatTimestamp(item.slideStart)}
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        void copyToClipboard(singleText, item.slide.id)
                      }
                      className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded transition-colors cursor-pointer"
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-400" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          Copy
                        </>
                      )}
                    </button>
                  </div>

                  {/* Statement Script Line + Editable Time (Default 4s) */}
                  <div className="flex items-center justify-between gap-2.5 py-1 border-b border-slate-800/60">
                    <div className="min-w-0 flex-1">
                      <span className="block text-[10px] font-mono text-slate-500">
                        {formatTimestamp(item.statementStart)} · QUESTION
                      </span>
                      <p className="text-xs text-slate-100 font-medium leading-snug">
                        {item.lines.statementLine}
                      </p>
                    </div>
                    <div className="inline-flex items-center gap-1 bg-[#0A0F1A] border border-slate-700/80 rounded px-1.5 h-7 shrink-0">
                      <input
                        type="number"
                        min={0.5}
                        max={30}
                        step={0.5}
                        disabled={isLocked}
                        aria-label={`Slide ${item.idx + 1} question duration`}
                        value={item.slide.statementSeconds}
                        onChange={(e) =>
                          onUpdateSlide({
                            ...item.slide,
                            statementSeconds: clampSeconds(e.target.value, 4),
                          })
                        }
                        className="w-9 bg-transparent text-right font-mono tabular-nums text-xs text-blue-300 focus:outline-none"
                      />
                      <span className="text-[10px] font-mono text-slate-400">
                        s
                      </span>
                    </div>
                  </div>

                  {/* Each Option Script Line + Editable Time (Default 2s) */}
                  <div className="space-y-1.5">
                    {item.slide.options.map((opt, oIdx) => (
                      <div
                        key={opt.key}
                        className="flex items-center justify-between gap-2.5"
                      >
                        <div className="min-w-0 flex-1">
                          <span className="font-mono text-[10px] text-slate-500 mr-1.5 tabular-nums">
                            {formatTimestamp(item.optionStarts[oIdx])}
                          </span>
                          <span className="text-xs text-slate-200">
                            {item.lines.optionLines[oIdx]}
                          </span>
                        </div>
                        <div className="inline-flex items-center gap-1 bg-[#0A0F1A] border border-slate-700/80 rounded px-1.5 h-6 shrink-0">
                          <input
                            type="number"
                            min={0.5}
                            max={20}
                            step={0.5}
                            disabled={isLocked}
                            aria-label={`Slide ${item.idx + 1} Option ${opt.key} duration`}
                            value={opt.durationSeconds}
                            onChange={(e) =>
                              updateOptionTime(
                                item.slide,
                                opt.key,
                                clampSeconds(e.target.value, 2),
                              )
                            }
                            className="w-9 bg-transparent text-right font-mono tabular-nums text-[11px] text-slate-100 focus:outline-none"
                          />
                          <span className="text-[10px] font-mono text-slate-400">
                            s
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Countdown Timer Row + Editable Time */}
                  <div className="flex items-center justify-between gap-2.5 pt-1 border-t border-slate-800/60">
                    <div className="text-xs text-amber-300/90 font-mono tabular-nums">
                      {formatTimestamp(item.timerStart)} · Countdown Timer
                    </div>
                    <div className="inline-flex items-center gap-1 bg-[#0A0F1A] border border-slate-700/80 rounded px-1.5 h-6 shrink-0">
                      <input
                        type="number"
                        min={1}
                        max={30}
                        step={1}
                        disabled={isLocked}
                        aria-label={`Slide ${item.idx + 1} countdown seconds`}
                        value={item.slide.countdownSeconds}
                        onChange={(e) =>
                          onUpdateSlide({
                            ...item.slide,
                            countdownSeconds: Math.round(
                              clampSeconds(e.target.value, 5, 1, 30),
                            ),
                          })
                        }
                        className="w-9 bg-transparent text-right font-mono tabular-nums text-[11px] text-amber-300 focus:outline-none"
                      />
                      <span className="text-[10px] font-mono text-slate-400">
                        s
                      </span>
                    </div>
                  </div>

                  {/* Correct Answer Reveal Row + Editable Hold Time */}
                  {item.lines.answerLine && (
                    <div className="flex items-center justify-between gap-2.5">
                      <div className="min-w-0 flex-1 text-xs text-emerald-400 leading-snug">
                        <span className="font-mono text-[10px] text-emerald-500/80 mr-1.5 tabular-nums">
                          {formatTimestamp(item.revealStart)}
                        </span>
                        {item.lines.answerLine}
                      </div>
                      <div className="inline-flex items-center gap-1 bg-[#0A0F1A] border border-slate-700/80 rounded px-1.5 h-6 shrink-0">
                        <input
                          type="number"
                          min={0.5}
                          max={15}
                          step={0.5}
                          disabled={isLocked}
                          aria-label={`Slide ${item.idx + 1} reveal duration`}
                          value={item.slide.revealSeconds}
                          onChange={(e) =>
                            onUpdateSlide({
                              ...item.slide,
                              revealSeconds: clampSeconds(
                                e.target.value,
                                2,
                                0.5,
                                15,
                              ),
                            })
                          }
                          className="w-9 bg-transparent text-right font-mono tabular-nums text-[11px] text-emerald-300 focus:outline-none"
                        />
                        <span className="text-[10px] font-mono text-slate-400">
                          s
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Ready-to-Copy Full Script Box */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-300">
              Full Copy-Ready Script
            </span>
            <span className="text-[11px] font-mono tabular-nums text-slate-400">
              {fullScriptText.split(/\s+/).filter(Boolean).length} words
            </span>
          </div>
          <textarea
            readOnly
            value={fullScriptText}
            rows={8}
            onFocus={(e) => e.currentTarget.select()}
            className="w-full rounded-lg bg-[#0A0F1A] border border-slate-800 px-3.5 py-3 text-xs leading-relaxed text-slate-200 font-mono focus:outline-none focus:border-blue-500 resize-y"
          />
        </div>
      </div>

      {/* Bottom Copy & Download Actions */}
      <div className="p-4 border-t border-slate-800/90 bg-[#0E1420] flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => void copyToClipboard(fullScriptText, 'full')}
          className="flex-[1.4] py-2.5 px-4 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
        >
          {copiedKey === 'full' ? (
            <>
              <Check className="w-4 h-4" />
              Copied Full Script!
            </>
          ) : (
            <>
              <Copy className="w-4 h-4" />
              Copy Full Script
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleDownloadTxt}
          className="flex-1 py-2.5 px-4 text-sm font-medium text-slate-100 bg-slate-800 hover:bg-slate-700 border border-slate-700/80 rounded-lg inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
        >
          <Download className="w-4 h-4 text-slate-300" />
          Download .txt
        </button>
      </div>
    </div>
  );
}
