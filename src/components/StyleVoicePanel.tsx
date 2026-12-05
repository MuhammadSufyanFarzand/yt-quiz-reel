import { useState } from 'react';
import { Check, Monitor, Smartphone } from 'lucide-react';
import { VIDEO_THEMES } from '../lib/canvasRenderer';
import { ProjectSettings, VideoThemeId } from '../types/quiz';

interface StyleVoicePanelProps {
  settings: ProjectSettings;
  isLocked: boolean;
  onChangeSettings: (patch: Partial<ProjectSettings>) => void;
  onApplyDefaultsToAllSlides: () => void;
}

const STATEMENT_PRESETS = [2, 3, 4, 5];
const OPTION_PRESETS = [1, 1.5, 2, 3];
const REVEAL_PRESETS = [1.5, 2, 3, 4];

export function StyleVoicePanel({
  settings,
  isLocked,
  onChangeSettings,
  onApplyDefaultsToAllSlides,
}: StyleVoicePanelProps) {
  const [appliedNotice, setAppliedNotice] = useState(false);

  const handleApplyAll = () => {
    onApplyDefaultsToAllSlides();
    setAppliedNotice(true);
    window.setTimeout(() => setAppliedNotice(false), 1800);
  };

  return (
    <div className="h-full overflow-y-auto p-5 space-y-6">
      <div>
        <h2 className="text-base font-semibold text-slate-100 font-display">
          Style &amp; Default Timing
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">
          Configure video format, visual theme, default timings for new slides, and sound effects.
        </p>
      </div>

      {/* Project Title */}
      <div className="space-y-1.5">
        <label
          htmlFor="project-title"
          className="text-xs font-medium text-slate-300"
        >
          Video Title (export filename)
        </label>
        <input
          id="project-title"
          type="text"
          disabled={isLocked}
          value={settings.title}
          onChange={(e) => onChangeSettings({ title: e.target.value })}
          placeholder="My Quiz Video"
          className="w-full h-9 rounded-lg bg-[#141B29] border border-slate-700/80 px-3 text-sm text-slate-100 focus:outline-none focus:border-blue-500"
        />
      </div>

      {/* Aspect Ratio */}
      <div className="space-y-2">
        <span className="text-xs font-medium text-slate-300">Video Format</span>
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            disabled={isLocked}
            onClick={() => onChangeSettings({ aspectRatio: '9:16' })}
            className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
              settings.aspectRatio === '9:16'
                ? 'bg-blue-600/15 border-blue-500 text-white'
                : 'bg-[#141B29] border-slate-800 text-slate-300 hover:border-slate-700'
            }`}
          >
            <div className="flex items-center gap-2 font-medium text-sm">
              <Smartphone className="w-4 h-4 text-blue-400" />
              <span>9:16 Vertical</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1 font-mono tabular-nums">
              Shorts · Reels · TikTok
            </p>
          </button>

          <button
            type="button"
            disabled={isLocked}
            onClick={() => onChangeSettings({ aspectRatio: '16:9' })}
            className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
              settings.aspectRatio === '16:9'
                ? 'bg-blue-600/15 border-blue-500 text-white'
                : 'bg-[#141B29] border-slate-800 text-slate-300 hover:border-slate-700'
            }`}
          >
            <div className="flex items-center gap-2 font-medium text-sm">
              <Monitor className="w-4 h-4 text-blue-400" />
              <span>16:9 Landscape</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1 font-mono tabular-nums">
              YouTube · Widescreen
            </p>
          </button>
        </div>
      </div>

      {/* Export File Format & Quality */}
      <div className="space-y-3 pt-2 border-t border-slate-800/80">
        <span className="text-xs font-medium text-slate-300 block pt-2">
          Export Format &amp; Quality
        </span>

        <div className="grid grid-cols-3 gap-2">
          {(
            [
              { id: 'mp4', label: 'MP4', sub: 'H.264' },
              { id: 'mov', label: 'MOV', sub: 'QuickTime' },
              { id: 'webm', label: 'WebM', sub: 'VP9' },
            ] as const
          ).map((fmt) => (
            <button
              key={fmt.id}
              type="button"
              disabled={isLocked}
              onClick={() => onChangeSettings({ exportFormat: fmt.id })}
              className={`py-2 px-2.5 rounded-lg border text-center transition-colors cursor-pointer ${
                settings.exportFormat === fmt.id
                  ? 'bg-blue-600/20 border-blue-500 text-white'
                  : 'bg-[#141B29] border-slate-800 text-slate-300 hover:border-slate-700'
              }`}
            >
              <div className="text-xs font-semibold font-mono">.{fmt.label}</div>
              <div className="text-[10px] text-slate-400 mt-0.5">{fmt.sub}</div>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-4 gap-2">
          {(
            [
              { id: '720p', label: '720p', sub: 'HD' },
              { id: '1080p', label: '1080p', sub: 'Full HD' },
              { id: '1440p', label: '1440p', sub: '2K' },
              { id: '4k', label: '4K', sub: 'UHD' },
            ] as const
          ).map((res) => (
            <button
              key={res.id}
              type="button"
              disabled={isLocked}
              onClick={() => onChangeSettings({ exportResolution: res.id })}
              className={`py-2 px-1.5 rounded-lg border text-center transition-colors cursor-pointer ${
                settings.exportResolution === res.id
                  ? 'bg-blue-600/20 border-blue-500 text-white'
                  : 'bg-[#141B29] border-slate-800 text-slate-300 hover:border-slate-700'
              }`}
            >
              <div className="text-xs font-semibold font-mono tabular-nums">
                {res.label}
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">{res.sub}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Visual Themes */}
      <div className="space-y-2">
        <span className="text-xs font-medium text-slate-300">
          Broadcast Theme
        </span>
        <div className="grid grid-cols-2 gap-2.5">
          {(Object.keys(VIDEO_THEMES) as VideoThemeId[]).map((themeId) => {
            const theme = VIDEO_THEMES[themeId];
            const active = settings.theme === themeId;
            return (
              <button
                key={themeId}
                type="button"
                disabled={isLocked}
                onClick={() => onChangeSettings({ theme: themeId })}
                className={`p-2.5 rounded-lg border flex items-center gap-2.5 text-left transition-colors cursor-pointer ${
                  active
                    ? 'bg-slate-800/90 border-blue-500 text-white'
                    : 'bg-[#141B29] border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                <span
                  className="w-6 h-6 rounded-md border border-white/15 shrink-0"
                  style={{ backgroundColor: theme.swatch }}
                />
                <span className="text-xs font-medium truncate">
                  {theme.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Default Slide Pacing Controls */}
      <div className="space-y-4 pt-2 border-t border-slate-800/80">
        <div>
          <span className="text-xs font-medium text-slate-300 block pt-2">
            Default Slide Timing
          </span>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Applied automatically to every new question (you can also customize any individual question or option in the Editor or Script tab).
          </p>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-300">Default question silence</span>
            <span className="font-mono tabular-nums text-slate-400">
              {settings.statementDuration}s
            </span>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {STATEMENT_PRESETS.map((sec) => (
              <button
                key={sec}
                type="button"
                disabled={isLocked}
                onClick={() => onChangeSettings({ statementDuration: sec })}
                className={`py-1.5 text-xs font-mono tabular-nums rounded-md border transition-colors cursor-pointer ${
                  settings.statementDuration === sec
                    ? 'bg-blue-600/20 border-blue-500 text-blue-300 font-semibold'
                    : 'bg-[#141B29] border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                {sec}s
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-300">Default each option time</span>
            <span className="font-mono tabular-nums text-slate-400">
              {settings.optionDuration}s
            </span>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {OPTION_PRESETS.map((sec) => (
              <button
                key={sec}
                type="button"
                disabled={isLocked}
                onClick={() => onChangeSettings({ optionDuration: sec })}
                className={`py-1.5 text-xs font-mono tabular-nums rounded-md border transition-colors cursor-pointer ${
                  settings.optionDuration === sec
                    ? 'bg-blue-600/20 border-blue-500 text-blue-300 font-semibold'
                    : 'bg-[#141B29] border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                {sec}s
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-300">Default answer reveal hold</span>
            <span className="font-mono tabular-nums text-slate-400">
              {settings.revealDuration}s
            </span>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {REVEAL_PRESETS.map((sec) => (
              <button
                key={sec}
                type="button"
                disabled={isLocked}
                onClick={() => onChangeSettings({ revealDuration: sec })}
                className={`py-1.5 text-xs font-mono tabular-nums rounded-md border transition-colors cursor-pointer ${
                  settings.revealDuration === sec
                    ? 'bg-blue-600/20 border-blue-500 text-blue-300 font-semibold'
                    : 'bg-[#141B29] border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                {sec}s
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          disabled={isLocked}
          onClick={handleApplyAll}
          className="w-full py-2 px-3 text-xs font-medium text-slate-100 bg-slate-800 hover:bg-slate-700 border border-slate-700/80 disabled:opacity-40 rounded-lg inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
        >
          {appliedNotice ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              Applied to All Slides
            </>
          ) : (
            <span>
              Apply ({settings.statementDuration}s / {settings.optionDuration}s /{' '}
              {settings.revealDuration}s) to All Slides
            </span>
          )}
        </button>
      </div>

      {/* Sound Effects Toggle */}
      <div className="space-y-3 pt-2 border-t border-slate-800/80">
        <span className="text-xs font-medium text-slate-300 block pt-2">
          Sound Effects
        </span>

        <label className="flex items-start gap-2.5 text-sm text-slate-200 cursor-pointer select-none">
          <input
            type="checkbox"
            disabled={isLocked}
            checked={settings.soundEffects}
            onChange={(e) =>
              onChangeSettings({ soundEffects: e.target.checked })
            }
            className="mt-0.5 rounded border-slate-600 bg-slate-900 text-blue-600 focus:ring-blue-500"
          />
          <span>
            Enable quiz sound effects
            <span className="block text-xs text-slate-400">
              Includes option pops, countdown ticks, answer reveal chime, and slide transition swoosh in both preview and exported video.
            </span>
          </span>
        </label>
      </div>
    </div>
  );
}
