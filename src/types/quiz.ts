export type OptionKey = 'A' | 'B' | 'C' | 'D';

export const OPTION_KEYS: OptionKey[] = ['A', 'B', 'C', 'D'];

export interface QuizOption {
  key: OptionKey;
  /** Visible text on the option card (can be empty if image/video-only) */
  text: string;
  /** Optional image data URL or asset path */
  imageUrl?: string;
  /** Optional muted 1:1 video clip object URL */
  videoUrl?: string;
  /** Whether to show text overlay/caption when an image or video is attached */
  showTextWithImage: boolean;
  /** Duration in seconds to highlight this option (default 2s) */
  durationSeconds: number;
}

export interface QuizSlide {
  id: string;
  statement: string;
  /** Duration in seconds to display the question before options start (default 4s) */
  statementSeconds: number;
  options: QuizOption[];
  correctKey: OptionKey;
  countdownSeconds: number;
  /** Duration in seconds to hold on the correct answer reveal (default 2s) */
  revealSeconds: number;
}

export type VideoAspectRatio = '9:16' | '16:9';

export type ExportFormat = 'mp4' | 'mov' | 'webm';

export type ExportResolution = '720p' | '1080p' | '1440p' | '4k';

export type ExportFps = 30 | 60;

export type VideoThemeId =
  | 'midnight'
  | 'studio-light'
  | 'emerald-quiz'
  | 'crimson-stage';

export interface ProjectSettings {
  title: string;
  aspectRatio: VideoAspectRatio;
  theme: VideoThemeId;
  /** Default seconds for new question statements (default 4s) */
  statementDuration: number;
  /** Default seconds for each new MCQ option (default 2s) */
  optionDuration: number;
  /** Default seconds to hold on the correct answer reveal (default 2s) */
  revealDuration: number;
  /** Synthesized broadcast SFX (option pop, countdown ticks, reveal chime, swoosh) */
  soundEffects: boolean;
  /** Export container format (default mp4) */
  exportFormat: ExportFormat;
  /** Export video resolution (default 1080p Full HD, up to 4K UHD) */
  exportResolution: ExportResolution;
  /** Export frame rate (default 30fps) */
  exportFps: ExportFps;
}

export type PlaybackPhase =
  | 'idle'
  | 'statement'
  | 'option'
  | 'countdown'
  | 'reveal'
  | 'transition';

export interface RenderFrameState {
  slide: QuizSlide;
  slideIndex: number;
  totalSlides: number;
  phase: PlaybackPhase;
  /** Progress 0..1 within the current phase */
  phaseProgress: number;
  /** Currently highlighted option index (0..3) when phase === 'option' */
  activeOptionIndex: number;
  /** Highest option index revealed so far (-1..3) */
  revealedOptionCount: number;
  /** Remaining countdown time in seconds (float) */
  countdownRemaining: number;
  /** Total countdown seconds for this slide */
  countdownTotal: number;
  /** Seconds elapsed since reveal began (for confetti/pop animations) */
  revealElapsed: number;
  /** Elapsed time in seconds for subtle continuous animations */
  clock: number;
  /** Transition opacity 0..1 when switching slides */
  fadeAlpha: number;
}
