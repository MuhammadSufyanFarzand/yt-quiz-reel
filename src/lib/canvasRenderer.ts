import {
  ExportResolution,
  ProjectSettings,
  QuizOption,
  RenderFrameState,
  VideoAspectRatio,
  VideoThemeId,
} from '../types/quiz';

export interface ThemePalette {
  id: VideoThemeId;
  name: string;
  swatch: string;
  bgTop: string;
  bgBottom: string;
  glowColor: string;
  gridColor: string;
  statementBg: string;
  statementBorder: string;
  statementText: string;
  metaText: string;
  cardBg: string;
  cardBorder: string;
  cardText: string;
  badgeBg: string;
  badgeText: string;
  activeBorder: string;
  activeBg: string;
  activeBadgeBg: string;
  activeBadgeText: string;
  correctBg: string;
  correctBorder: string;
  correctBadgeBg: string;
  correctText: string;
  timerTrack: string;
  timerFill: string;
  timerWarn: string;
  timerUrgent: string;
}

export const VIDEO_THEMES: Record<VideoThemeId, ThemePalette> = {
  midnight: {
    id: 'midnight',
    name: 'Midnight Broadcast',
    swatch: '#1E3A8A',
    bgTop: '#0A1022',
    bgBottom: '#131D36',
    glowColor: 'rgba(37, 99, 235, 0.22)',
    gridColor: 'rgba(148, 163, 184, 0.06)',
    statementBg: 'rgba(19, 29, 54, 0.92)',
    statementBorder: 'rgba(148, 163, 184, 0.22)',
    statementText: '#F8FAFC',
    metaText: '#94A3B8',
    cardBg: 'rgba(22, 33, 60, 0.88)',
    cardBorder: 'rgba(148, 163, 184, 0.20)',
    cardText: '#F1F5F9',
    badgeBg: '#1E293B',
    badgeText: '#E2E8F0',
    activeBorder: '#3B82F6',
    activeBg: 'rgba(37, 99, 235, 0.24)',
    activeBadgeBg: '#3B82F6',
    activeBadgeText: '#FFFFFF',
    correctBg: 'rgba(16, 185, 129, 0.24)',
    correctBorder: '#10B981',
    correctBadgeBg: '#10B981',
    correctText: '#FFFFFF',
    timerTrack: 'rgba(148, 163, 184, 0.18)',
    timerFill: '#3B82F6',
    timerWarn: '#F59E0B',
    timerUrgent: '#EF4444',
  },
  'studio-light': {
    id: 'studio-light',
    name: 'Studio Daylight',
    swatch: '#F1F5F9',
    bgTop: '#F8FAFC',
    bgBottom: '#E6EEF8',
    glowColor: 'rgba(37, 99, 235, 0.08)',
    gridColor: 'rgba(15, 23, 42, 0.045)',
    statementBg: '#FFFFFF',
    statementBorder: 'rgba(15, 23, 42, 0.12)',
    statementText: '#0F172A',
    metaText: '#475569',
    cardBg: '#FFFFFF',
    cardBorder: 'rgba(15, 23, 42, 0.12)',
    cardText: '#0F172A',
    badgeBg: '#E2E8F0',
    badgeText: '#1E293B',
    activeBorder: '#2563EB',
    activeBg: '#EFF6FF',
    activeBadgeBg: '#2563EB',
    activeBadgeText: '#FFFFFF',
    correctBg: '#ECFDF5',
    correctBorder: '#059669',
    correctBadgeBg: '#059669',
    correctText: '#064E3B',
    timerTrack: 'rgba(15, 23, 42, 0.10)',
    timerFill: '#2563EB',
    timerWarn: '#D97706',
    timerUrgent: '#DC2626',
  },
  'emerald-quiz': {
    id: 'emerald-quiz',
    name: 'Emerald Arena',
    swatch: '#0F766E',
    bgTop: '#06191A',
    bgBottom: '#0C2D2D',
    glowColor: 'rgba(20, 184, 166, 0.20)',
    gridColor: 'rgba(94, 234, 212, 0.055)',
    statementBg: 'rgba(10, 38, 39, 0.92)',
    statementBorder: 'rgba(94, 234, 212, 0.22)',
    statementText: '#F0FDFA',
    metaText: '#99F6E4',
    cardBg: 'rgba(14, 48, 49, 0.85)',
    cardBorder: 'rgba(94, 234, 212, 0.18)',
    cardText: '#F0FDFA',
    badgeBg: '#134E4A',
    badgeText: '#CCFBF1',
    activeBorder: '#2DD4BF',
    activeBg: 'rgba(20, 184, 166, 0.26)',
    activeBadgeBg: '#14B8A6',
    activeBadgeText: '#042F2E',
    correctBg: 'rgba(16, 185, 129, 0.28)',
    correctBorder: '#34D399',
    correctBadgeBg: '#10B981',
    correctText: '#FFFFFF',
    timerTrack: 'rgba(94, 234, 212, 0.16)',
    timerFill: '#14B8A6',
    timerWarn: '#F59E0B',
    timerUrgent: '#F43F5E',
  },
  'crimson-stage': {
    id: 'crimson-stage',
    name: 'Obsidian Gold',
    swatch: '#D97706',
    bgTop: '#111015',
    bgBottom: '#1D1821',
    glowColor: 'rgba(245, 158, 11, 0.18)',
    gridColor: 'rgba(251, 191, 36, 0.05)',
    statementBg: 'rgba(28, 24, 34, 0.94)',
    statementBorder: 'rgba(251, 191, 36, 0.24)',
    statementText: '#FFFBEB',
    metaText: '#D6D3D1',
    cardBg: 'rgba(34, 29, 41, 0.88)',
    cardBorder: 'rgba(255, 255, 255, 0.14)',
    cardText: '#FAFAF9',
    badgeBg: '#292524',
    badgeText: '#FDE68A',
    activeBorder: '#F59E0B',
    activeBg: 'rgba(245, 158, 11, 0.20)',
    activeBadgeBg: '#F59E0B',
    activeBadgeText: '#1C1917',
    correctBg: 'rgba(16, 185, 129, 0.25)',
    correctBorder: '#10B981',
    correctBadgeBg: '#10B981',
    correctText: '#FFFFFF',
    timerTrack: 'rgba(255, 255, 255, 0.14)',
    timerFill: '#F59E0B',
    timerWarn: '#FB923C',
    timerUrgent: '#EF4444',
  },
};

export function getCanvasDimensions(aspectRatio: VideoAspectRatio): {
  width: number;
  height: number;
} {
  return aspectRatio === '9:16'
    ? { width: 1080, height: 1920 }
    : { width: 1920, height: 1080 };
}

export function getExportDimensions(
  aspectRatio: VideoAspectRatio,
  resolution: ExportResolution,
): { width: number; height: number } {
  const shortEdgeMap: Record<ExportResolution, number> = {
    '720p': 720,
    '1080p': 1080,
    '1440p': 1440,
    '4k': 2160,
  };
  const longEdgeMap: Record<ExportResolution, number> = {
    '720p': 1280,
    '1080p': 1920,
    '1440p': 2560,
    '4k': 3840,
  };
  const shortEdge = shortEdgeMap[resolution] ?? 1080;
  const longEdge = longEdgeMap[resolution] ?? 1920;
  return aspectRatio === '9:16'
    ? { width: shortEdge, height: longEdge }
    : { width: longEdge, height: shortEdge };
}

// Image cache so loaded option images render instantaneously on Canvas
const imageCache = new Map<string, HTMLImageElement>();
const imageLoadingPromises = new Map<string, Promise<HTMLImageElement | null>>();

export function loadImageCached(url?: string): Promise<HTMLImageElement | null> {
  if (!url) return Promise.resolve(null);
  const existing = imageCache.get(url);
  if (existing && existing.complete && existing.naturalWidth > 0) {
    return Promise.resolve(existing);
  }
  const inflight = imageLoadingPromises.get(url);
  if (inflight) return inflight;

  const promise = new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image();
    if (/^https?:\/\//i.test(url)) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => {
      imageCache.set(url, img);
      imageLoadingPromises.delete(url);
      resolve(img);
    };
    img.onerror = () => {
      imageLoadingPromises.delete(url);
      resolve(null);
    };
    img.src = url;
  });

  imageLoadingPromises.set(url, promise);
  return promise;
}

export function getLoadedImageSync(url?: string): HTMLImageElement | null {
  if (!url) return null;
  const img = imageCache.get(url);
  if (img && img.complete && img.naturalWidth > 0) {
    return img;
  }
  // Kick off async load for subsequent frames
  void loadImageCached(url);
  return null;
}

// Video cache for muted 1:1 option video clips
const videoCache = new Map<string, HTMLVideoElement>();
const videoLoadingPromises = new Map<string, Promise<HTMLVideoElement | null>>();

export function loadVideoCached(url?: string): Promise<HTMLVideoElement | null> {
  if (!url) return Promise.resolve(null);
  const existing = videoCache.get(url);
  if (existing && existing.readyState >= 2 && existing.videoWidth > 0) {
    return Promise.resolve(existing);
  }
  const inflight = videoLoadingPromises.get(url);
  if (inflight) return inflight;

  const promise = new Promise<HTMLVideoElement | null>((resolve) => {
    const video = existing ?? document.createElement('video');
    video.muted = true;
    video.defaultMuted = true;
    video.volume = 0;
    video.loop = true;
    video.playsInline = true;
    video.preload = 'auto';
    if (/^https?:\/\//i.test(url)) {
      video.crossOrigin = 'anonymous';
    }

    let settled = false;
    const finish = (result: HTMLVideoElement | null) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      video.removeEventListener('loadeddata', onReady);
      video.removeEventListener('canplay', onReady);
      video.removeEventListener('error', onError);
      videoLoadingPromises.delete(url);
      resolve(result);
    };

    const onReady = () => {
      videoCache.set(url, video);
      finish(video);
    };

    const onError = () => {
      finish(null);
    };

    const timer = window.setTimeout(() => {
      if (video.readyState >= 2) {
        videoCache.set(url, video);
        finish(video);
      } else {
        finish(null);
      }
    }, 5000);

    video.addEventListener('loadeddata', onReady);
    video.addEventListener('canplay', onReady);
    video.addEventListener('error', onError);

    if (!existing) {
      video.src = url;
      video.load();
    } else if (video.readyState >= 2) {
      onReady();
    }
  });

  videoLoadingPromises.set(url, promise);
  return promise;
}

export function getLoadedVideoSync(url?: string): HTMLVideoElement | null {
  if (!url) return null;
  const video = videoCache.get(url);
  if (video && video.readyState >= 2 && video.videoWidth > 0) {
    return video;
  }
  void loadVideoCached(url);
  return null;
}

export async function playSlideVideos(
  options: QuizOption[],
  resetToStart = false,
): Promise<void> {
  const activeUrls = new Set(
    options.map((o) => o.videoUrl).filter((u): u is string => Boolean(u)),
  );

  // Pause videos from other slides
  videoCache.forEach((vid, url) => {
    if (!activeUrls.has(url)) {
      try {
        vid.pause();
      } catch {
        // ignore pause errors
      }
    }
  });

  if (activeUrls.size === 0) return;

  await Promise.all(
    Array.from(activeUrls).map(async (url) => {
      const vid = await loadVideoCached(url);
      if (!vid) return;
      vid.muted = true;
      vid.defaultMuted = true;
      vid.volume = 0;
      vid.loop = true;
      if (resetToStart) {
        try {
          vid.currentTime = 0;
        } catch {
          // ignore seek errors
        }
      }
      try {
        await vid.play();
      } catch {
        // Ignore autoplay restrictions before user gesture
      }
    }),
  );
}

/**
 * Seeks every muted option video on the active slide to the exact looping
 * timestamp for deterministic, frame-accurate offline video export.
 */
export async function seekSlideVideosForOfflineFrame(
  options: QuizOption[],
  slideElapsedSec: number,
): Promise<void> {
  const urls = options
    .map((o) => o.videoUrl)
    .filter((u): u is string => Boolean(u));
  if (urls.length === 0) return;

  await Promise.all(
    urls.map(async (url) => {
      const vid = videoCache.get(url);
      if (!vid || vid.readyState < 2) return;
      try {
        if (!vid.paused) vid.pause();
      } catch {
        // ignore
      }
      const dur =
        Number.isFinite(vid.duration) && vid.duration > 0.05
          ? vid.duration
          : 0;
      const targetTime =
        dur > 0 ? ((slideElapsedSec % dur) + dur) % dur : 0;

      if (Math.abs(vid.currentTime - targetTime) < 0.008) {
        return;
      }

      await new Promise<void>((resolve) => {
        let done = false;
        const finish = () => {
          if (done) return;
          done = true;
          window.clearTimeout(timeout);
          vid.removeEventListener('seeked', finish);
          resolve();
        };
        const timeout = window.setTimeout(finish, 180);
        vid.addEventListener('seeked', finish, { once: true });
        try {
          vid.currentTime = targetTime;
        } catch {
          finish();
        }
      });
    }),
  );
}

export function pauseAllCachedVideos(): void {
  videoCache.forEach((vid) => {
    try {
      vid.pause();
    } catch {
      // ignore pause errors
    }
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const safeW = Math.max(0, w);
  const safeH = Math.max(0, h);
  const radius = Math.max(0, Math.min(r, safeW / 2, safeH / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + safeW - radius, y);
  ctx.quadraticCurveTo(x + safeW, y, x + safeW, y + radius);
  ctx.lineTo(x + safeW, y + safeH - radius);
  ctx.quadraticCurveTo(x + safeW, y + safeH, x + safeW - radius, y + safeH);
  ctx.lineTo(x + radius, y + safeH);
  ctx.quadraticCurveTo(x, y + safeH, x, y + safeH - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawMediaCover(
  ctx: CanvasRenderingContext2D,
  media: HTMLImageElement | HTMLVideoElement,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  const mediaW =
    media instanceof HTMLVideoElement ? media.videoWidth : media.naturalWidth;
  const mediaH =
    media instanceof HTMLVideoElement ? media.videoHeight : media.naturalHeight;
  if (!mediaW || !mediaH || w <= 0 || h <= 0) return;

  const mediaRatio = mediaW / mediaH;
  const boxRatio = w / h;
  let sx = 0;
  let sy = 0;
  let sw = mediaW;
  let sh = mediaH;

  if (mediaRatio > boxRatio) {
    sw = mediaH * boxRatio;
    sx = (mediaW - sw) / 2;
  } else {
    sh = mediaW / boxRatio;
    sy = (mediaH - sh) / 2;
  }

  ctx.drawImage(media, sx, sy, sw, sh, x, y, w, h);
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 4,
): string[] {
  const trimmed = text.trim();
  if (!trimmed) return [];
  const words = trimmed.split(/\s+/);
  const lines: string[] = [];
  let currentLine = '';

  for (const word of words) {
    const testLine = currentLine ? `${currentLine} ${word}` : word;
    if (ctx.measureText(testLine).width <= maxWidth) {
      currentLine = testLine;
    } else {
      if (currentLine) {
        lines.push(currentLine);
      }
      currentLine = word;
      if (lines.length === maxLines - 1) {
        break;
      }
    }
  }
  if (currentLine && lines.length < maxLines) {
    lines.push(currentLine);
  }
  return lines;
}

function drawCheckmark(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  color: string,
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(4, size * 0.18);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - size * 0.34, cy + size * 0.02);
  ctx.lineTo(cx - size * 0.08, cy + size * 0.28);
  ctx.lineTo(cx + size * 0.38, cy - size * 0.26);
  ctx.stroke();
  ctx.restore();
}

function drawConfettiBurst(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  elapsed: number,
  spread: number,
) {
  if (elapsed <= 0 || elapsed > 2.2) return;
  const colors = ['#10B981', '#34D399', '#F59E0B', '#60A5FA', '#F8FAFC'];
  const count = 24;
  ctx.save();
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (i % 3) * 0.14;
    const speed = spread * (0.55 + (i % 5) * 0.16);
    const t = Math.min(elapsed, 1.8);
    const dist = speed * (1 - Math.exp(-t * 3.1));
    const gravity = 190 * t * t;
    const px = cx + Math.cos(angle) * dist;
    const py = cy + Math.sin(angle) * dist * 0.72 + gravity;
    const alpha = Math.max(0, 1 - elapsed / 1.9);
    const size = 9 + (i % 4) * 3;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(px, py);
    ctx.rotate(angle + elapsed * (3 + (i % 4)));
    ctx.fillStyle = colors[i % colors.length];
    ctx.fillRect(-size / 2, -size / 3, size, size * 0.65);
    ctx.restore();
  }
  ctx.restore();
}

export function renderQuizFrame(
  ctx: CanvasRenderingContext2D,
  state: RenderFrameState,
  settings: ProjectSettings,
) {
  const { width, height } = getCanvasDimensions(settings.aspectRatio);
  const scaleX = ctx.canvas.width > 0 ? ctx.canvas.width / width : 1;
  const scaleY = ctx.canvas.height > 0 ? ctx.canvas.height / height : 1;
  const isVertical = settings.aspectRatio === '9:16';
  const theme = VIDEO_THEMES[settings.theme] ?? VIDEO_THEMES.midnight;
  const { slide } = state;

  ctx.save();
  ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.clearRect(0, 0, width, height);

  // 1. Studio gradient background
  const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
  bgGrad.addColorStop(0, theme.bgTop);
  bgGrad.addColorStop(1, theme.bgBottom);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // 2. Subtle radial spotlight
  const rad = ctx.createRadialGradient(
    width * 0.5,
    height * 0.22,
    40,
    width * 0.5,
    height * 0.35,
    Math.max(width, height) * 0.75,
  );
  rad.addColorStop(0, theme.glowColor);
  rad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, width, height);

  // 3. Subtle studio grid pattern
  ctx.strokeStyle = theme.gridColor;
  ctx.lineWidth = 1;
  const gridStep = isVertical ? 90 : 80;
  ctx.beginPath();
  for (let x = gridStep; x < width; x += gridStep) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
  }
  for (let y = gridStep; y < height; y += gridStep) {
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
  }
  ctx.stroke();

  // Apply transition fade on foreground slide content
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, state.fadeAlpha));

  const padX = isVertical ? 68 : 112;
  const contentW = width - padX * 2;

  // 4. Top header metadata (quiet typography, no cluttered pills)
  const topMetaY = isVertical ? 92 : 66;
  ctx.fillStyle = theme.metaText;
  ctx.font = `600 ${isVertical ? 30 : 24}px "Plus Jakarta Sans", sans-serif`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText(
    `QUESTION ${state.slideIndex + 1} OF ${state.totalSlides}`,
    padX,
    topMetaY,
  );

  // Thin progress hairline across top
  const progressBarW = isVertical ? 260 : 280;
  const progressBarX = width - padX - progressBarW;
  drawRoundedRect(ctx, progressBarX, topMetaY - 5, progressBarW, 10, 5);
  ctx.fillStyle = theme.timerTrack;
  ctx.fill();
  const overallProgress = (state.slideIndex + 1) / Math.max(1, state.totalSlides);
  drawRoundedRect(
    ctx,
    progressBarX,
    topMetaY - 5,
    Math.max(14, progressBarW * overallProgress),
    10,
    5,
  );
  ctx.fillStyle = theme.activeBorder;
  ctx.fill();

  // 5. Statement card at the top
  const statementY = isVertical ? 148 : 108;
  const statementH = isVertical ? 340 : 210;
  const statementHighlight = state.phase === 'statement';

  ctx.save();
  drawRoundedRect(ctx, padX, statementY, contentW, statementH, 32);
  ctx.fillStyle = theme.statementBg;
  ctx.fill();
  ctx.lineWidth = statementHighlight ? 5 : 2;
  ctx.strokeStyle = statementHighlight ? theme.activeBorder : theme.statementBorder;
  ctx.stroke();

  // Statement text with adaptive sizing
  const statementText = slide.statement.trim() || 'Write your question statement...';
  let fontSize = isVertical ? 56 : 50;
  let lines: string[] = [];
  const textMaxW = contentW - (isVertical ? 84 : 110);
  while (fontSize >= 32) {
    ctx.font = `700 ${fontSize}px "Outfit", sans-serif`;
    lines = wrapText(ctx, statementText, textMaxW, isVertical ? 4 : 3);
    const totalH = lines.length * fontSize * 1.24;
    if (totalH <= statementH - 64) break;
    fontSize -= 4;
  }

  ctx.fillStyle = theme.statementText;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const lineHeight = fontSize * 1.24;
  const textStartY =
    statementY + statementH / 2 - ((lines.length - 1) * lineHeight) / 2;
  lines.forEach((line, idx) => {
    ctx.fillText(line, width / 2, textStartY + idx * lineHeight);
  });

  ctx.restore();

  // 6. Options area (Middle)
  const optionsTop = statementY + statementH + (isVertical ? 54 : 38);
  const timerAreaH = isVertical ? 255 : 156;
  const optionsBottom = height - timerAreaH - (isVertical ? 54 : 38);
  const optionsAreaH = Math.max(240, optionsBottom - optionsTop);

  const hasAnyMedia = slide.options.some((o) =>
    Boolean(o.imageUrl || o.videoUrl),
  );
  const useGridLayout = hasAnyMedia || !isVertical;

  let correctCardCenter: { x: number; y: number } | null = null;

  if (hasAnyMedia) {
    // True 1:1 square cards for image and 1:1 muted video clip options
    const gap = isVertical ? 32 : 28;
    const cols = isVertical ? 2 : Math.max(2, slide.options.length);
    const rows = Math.ceil(slide.options.length / cols);
    const maxCellW = (contentW - gap * (cols - 1)) / cols;
    const maxCellH = (optionsAreaH - gap * (rows - 1)) / rows;
    const squareSize = Math.min(maxCellW, maxCellH);

    const gridW = cols * squareSize + gap * (cols - 1);
    const gridH = rows * squareSize + gap * (rows - 1);
    const startX = padX + (contentW - gridW) / 2;
    const startY = optionsTop + (optionsAreaH - gridH) / 2;

    for (let idx = 0; idx < slide.options.length; idx++) {
      const opt = slide.options[idx];
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const x = startX + col * (squareSize + gap);
      const y = startY + row * (squareSize + gap);

      const isCorrect = opt.key === slide.correctKey;
      if (isCorrect) {
        correctCardCenter = { x: x + squareSize / 2, y: y + squareSize / 2 };
      }

      drawOptionCard({
        ctx,
        opt,
        idx,
        x,
        y,
        w: squareSize,
        h: squareSize,
        isImageGrid: true,
        isVertical,
        state,
        theme,
      });
    }
  } else if (useGridLayout) {
    // 2x2 grid for text-only options in 16:9 landscape
    const gap = 30;
    const cols = 2;
    const rows = Math.ceil(slide.options.length / cols);
    const cellW = (contentW - gap * (cols - 1)) / cols;
    const cellH = (optionsAreaH - gap * (rows - 1)) / rows;

    for (let idx = 0; idx < slide.options.length; idx++) {
      const opt = slide.options[idx];
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const x = padX + col * (cellW + gap);
      const y = optionsTop + row * (cellH + gap);

      const isCorrect = opt.key === slide.correctKey;
      if (isCorrect) {
        correctCardCenter = { x: x + cellW / 2, y: y + cellH / 2 };
      }

      drawOptionCard({
        ctx,
        opt,
        idx,
        x,
        y,
        w: cellW,
        h: cellH,
        isImageGrid: false,
        isVertical,
        state,
        theme,
      });
    }
  } else {
    // Vertical stacked option bars (9:16 text-only — classic high-impact Shorts/Reels format)
    const count = Math.max(1, slide.options.length);
    const gap = 28;
    const maxCardH = 198;
    const cellH = Math.min(maxCardH, (optionsAreaH - gap * (count - 1)) / count);
    const totalStackH = cellH * count + gap * (count - 1);
    const stackStartY = optionsTop + (optionsAreaH - totalStackH) / 2;

    for (let idx = 0; idx < slide.options.length; idx++) {
      const opt = slide.options[idx];
      const x = padX;
      const y = stackStartY + idx * (cellH + gap);
      const isCorrect = opt.key === slide.correctKey;
      if (isCorrect) {
        correctCardCenter = { x: x + contentW / 2, y: y + cellH / 2 };
      }

      drawOptionCard({
        ctx,
        opt,
        idx,
        x,
        y,
        w: contentW,
        h: cellH,
        isImageGrid: false,
        isVertical,
        state,
        theme,
      });
    }
  }

  // Confetti burst centered on the correct answer card during reveal
  if (state.phase === 'reveal' && correctCardCenter) {
    drawConfettiBurst(
      ctx,
      correctCardCenter.x,
      correctCardCenter.y,
      state.revealElapsed,
      isVertical ? 320 : 380,
    );
  }

  // 7. Bottom Countdown Timer / Reveal Banner
  const timerY = height - timerAreaH - (isVertical ? 48 : 30);
  drawBottomTimerDock({
    ctx,
    x: padX,
    y: timerY,
    w: contentW,
    h: timerAreaH,
    isVertical,
    state,
    theme,
  });

  ctx.restore(); // end fadeAlpha
  ctx.restore();
}

interface DrawOptionCardParams {
  ctx: CanvasRenderingContext2D;
  opt: QuizOption;
  idx: number;
  x: number;
  y: number;
  w: number;
  h: number;
  isImageGrid: boolean;
  isVertical: boolean;
  state: RenderFrameState;
  theme: ThemePalette;
}

function drawOptionCard({
  ctx,
  opt,
  idx,
  x,
  y,
  w,
  h,
  isImageGrid,
  isVertical,
  state,
  theme,
}: DrawOptionCardParams) {
  const isSpeaking =
    state.phase === 'option' && state.activeOptionIndex === idx;
  const isRevealed = state.phase === 'reveal';
  const isCorrect = opt.key === slideCorrectKey(state);
  const isDimmed = isRevealed && !isCorrect;
  const isNotYetSpoken =
    (state.phase === 'statement' || state.phase === 'option') &&
    state.revealedOptionCount >= 0 &&
    idx > state.revealedOptionCount;

  // Compute subtle scale emphasis
  let scale = 1;
  if (isSpeaking) {
    scale = 1.028;
  } else if (isRevealed && isCorrect) {
    const pop = Math.sin(Math.min(state.revealElapsed, 0.35) * (Math.PI / 0.35));
    scale = 1.02 + pop * 0.025;
  }

  ctx.save();
  ctx.globalAlpha *= isDimmed ? 0.38 : isNotYetSpoken ? 0.62 : 1;
  ctx.translate(x + w / 2, y + h / 2);
  ctx.scale(scale, scale);
  ctx.translate(-(x + w / 2), -(y + h / 2));

  const radius = isImageGrid ? 28 : 26;

  // Card background & border
  drawRoundedRect(ctx, x, y, w, h, radius);
  if (isRevealed && isCorrect) {
    ctx.fillStyle = theme.correctBg;
  } else if (isSpeaking) {
    ctx.fillStyle = theme.activeBg;
  } else {
    ctx.fillStyle = theme.cardBg;
  }
  ctx.fill();

  // If video or image option, clip and draw media cleanly inside the 1:1 card
  const videoEl = getLoadedVideoSync(opt.videoUrl);
  const imgEl = !videoEl ? getLoadedImageSync(opt.imageUrl) : null;
  const activeMedia: HTMLVideoElement | HTMLImageElement | null =
    videoEl ?? imgEl;

  if (isImageGrid && activeMedia) {
    ctx.save();
    drawRoundedRect(ctx, x + 4, y + 4, w - 8, h - 8, radius - 3);
    ctx.clip();
    drawMediaCover(ctx, activeMedia, x + 4, y + 4, w - 8, h - 8);

    // Subtle dark scrim at bottom if text caption is shown
    if (opt.showTextWithImage && opt.text.trim()) {
      const scrimH = Math.min(h * 0.44, 150);
      const scrim = ctx.createLinearGradient(0, y + h - scrimH, 0, y + h);
      scrim.addColorStop(0, 'rgba(0, 0, 0, 0)');
      scrim.addColorStop(0.45, 'rgba(0, 0, 0, 0.68)');
      scrim.addColorStop(1, 'rgba(0, 0, 0, 0.88)');
      ctx.fillStyle = scrim;
      ctx.fillRect(x, y + h - scrimH, w, scrimH);
    }

    // Subtle emerald wash on correct media reveal
    if (isRevealed && isCorrect) {
      ctx.fillStyle = 'rgba(16, 185, 129, 0.18)';
      ctx.fillRect(x, y, w, h);
    }
    ctx.restore();
  }

  // Card outline stroke
  drawRoundedRect(ctx, x, y, w, h, radius);
  if (isRevealed && isCorrect) {
    ctx.lineWidth = 7;
    ctx.strokeStyle = theme.correctBorder;
  } else if (isSpeaking) {
    ctx.lineWidth = 6;
    ctx.strokeStyle = theme.activeBorder;
  } else {
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = theme.cardBorder;
  }
  ctx.stroke();

  if (isImageGrid) {
    // Corner Key Badge (A/B/C/D)
    const badgeSize = isVertical ? 76 : 68;
    const badgeX = x + 22;
    const badgeY = y + 22;
    drawRoundedRect(ctx, badgeX, badgeY, badgeSize, badgeSize, 18);
    ctx.fillStyle =
      isRevealed && isCorrect
        ? theme.correctBadgeBg
        : isSpeaking
          ? theme.activeBadgeBg
          : 'rgba(15, 23, 42, 0.86)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.stroke();

    ctx.fillStyle =
      isRevealed && isCorrect
        ? '#FFFFFF'
        : isSpeaking
          ? theme.activeBadgeText
          : '#FFFFFF';
    ctx.font = `800 ${isVertical ? 40 : 36}px "Outfit", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(opt.key, badgeX + badgeSize / 2, badgeY + badgeSize / 2 + 1);

    // Reveal Checkmark in top-right corner
    if (isRevealed && isCorrect) {
      const ckSize = isVertical ? 74 : 64;
      const ckX = x + w - ckSize - 22;
      const ckY = y + 22;
      ctx.beginPath();
      ctx.arc(ckX + ckSize / 2, ckY + ckSize / 2, ckSize / 2, 0, Math.PI * 2);
      ctx.fillStyle = theme.correctBadgeBg;
      ctx.fill();
      drawCheckmark(ctx, ckX + ckSize / 2, ckY + ckSize / 2, ckSize * 0.56, '#FFFFFF');
    }

    // Text label on media card (or centered text if no image/video on this cell)
    const labelText = opt.text.trim();
    if (activeMedia) {
      if (opt.showTextWithImage && labelText) {
        ctx.font = `700 ${isVertical ? 36 : 30}px "Outfit", sans-serif`;
        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        const lines = wrapText(ctx, labelText, w - 44, 2);
        const lh = isVertical ? 42 : 36;
        lines.forEach((line, i) => {
          const ly = y + h - 24 - (lines.length - 1 - i) * lh;
          ctx.fillText(line, x + w / 2, ly);
        });
      }
    } else {
      // No image uploaded on this option yet, display crisp centered text
      const displayLabel = labelText || `Option ${opt.key}`;
      ctx.font = `700 ${isVertical ? 40 : 38}px "Outfit", sans-serif`;
      ctx.fillStyle = isRevealed && isCorrect ? theme.correctText : theme.cardText;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const lines = wrapText(ctx, displayLabel, w - 56, 3);
      const lh = isVertical ? 48 : 44;
      const startY = y + h / 2 + 14 - ((lines.length - 1) * lh) / 2;
      lines.forEach((line, i) => {
        ctx.fillText(line, x + w / 2, startY + i * lh);
      });
    }
  } else {
    // Horizontal bar option card (Vertical 9:16 text-only layout)
    const badgeSize = 104;
    const badgeX = x + 32;
    const badgeY = y + (h - badgeSize) / 2;

    drawRoundedRect(ctx, badgeX, badgeY, badgeSize, badgeSize, 22);
    ctx.fillStyle =
      isRevealed && isCorrect
        ? theme.correctBadgeBg
        : isSpeaking
          ? theme.activeBadgeBg
          : theme.badgeBg;
    ctx.fill();

    ctx.fillStyle =
      isRevealed && isCorrect
        ? '#FFFFFF'
        : isSpeaking
          ? theme.activeBadgeText
          : theme.badgeText;
    ctx.font = '800 50px "Outfit", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(opt.key, badgeX + badgeSize / 2, badgeY + badgeSize / 2 + 2);

    // Option text
    const displayLabel = opt.text.trim() || `Option ${opt.key}`;
    const textX = badgeX + badgeSize + 36;
    const rightReserve = isRevealed && isCorrect ? 116 : 40;
    const textMaxW = x + w - textX - rightReserve;

    let optFontSize = 48;
    let lines: string[] = [];
    while (optFontSize >= 30) {
      ctx.font = `700 ${optFontSize}px "Outfit", sans-serif`;
      lines = wrapText(ctx, displayLabel, textMaxW, 2);
      if (lines.length <= 2) break;
      optFontSize -= 4;
    }

    ctx.fillStyle = isRevealed && isCorrect ? theme.correctText : theme.cardText;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const lh = optFontSize * 1.18;
    const startY = y + h / 2 - ((lines.length - 1) * lh) / 2;
    lines.forEach((line, i) => {
      ctx.fillText(line, textX, startY + i * lh);
    });

    // Right status indicator (checkmark on reveal)
    if (isRevealed && isCorrect) {
      const ckR = 36;
      const ckCx = x + w - 68;
      const ckCy = y + h / 2;
      ctx.beginPath();
      ctx.arc(ckCx, ckCy, ckR, 0, Math.PI * 2);
      ctx.fillStyle = theme.correctBadgeBg;
      ctx.fill();
      drawCheckmark(ctx, ckCx, ckCy, 44, '#FFFFFF');
    }
  }

  ctx.restore();
}

function slideCorrectKey(state: RenderFrameState) {
  return state.slide.correctKey;
}

interface DrawTimerParams {
  ctx: CanvasRenderingContext2D;
  x: number;
  y: number;
  w: number;
  h: number;
  isVertical: boolean;
  state: RenderFrameState;
  theme: ThemePalette;
}

function drawBottomTimerDock({
  ctx,
  x,
  y,
  w,
  h,
  isVertical,
  state,
  theme,
}: DrawTimerParams) {
  ctx.save();

  if (state.phase === 'reveal') {
    // Correct Answer Celebration Banner
    const correctOpt = state.slide.options.find(
      (o) => o.key === state.slide.correctKey,
    );
    const answerName =
      correctOpt?.text.trim() || `Option ${state.slide.correctKey}`;

    const bannerH = isVertical ? 148 : 112;
    const bannerY = y + (h - bannerH) / 2;
    drawRoundedRect(ctx, x, bannerY, w, bannerH, 28);
    ctx.fillStyle = theme.correctBadgeBg;
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `600 ${isVertical ? 28 : 22}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText('CORRECT ANSWER', x + w / 2, bannerY + bannerH * 0.31);

    ctx.font = `800 ${isVertical ? 48 : 40}px "Outfit", sans-serif`;
    const answerLine = `Option ${state.slide.correctKey} · ${answerName}`;
    ctx.fillText(answerLine, x + w / 2, bannerY + bannerH * 0.67, w - 64);

    ctx.restore();
    return;
  }

  const isCounting = state.phase === 'countdown';
  const total = Math.max(1, state.countdownTotal);
  const remaining = isCounting ? Math.max(0, state.countdownRemaining) : total;
  const fraction = Math.max(0, Math.min(1, remaining / total));
  const displaySec = Math.ceil(remaining);

  // Determine timer accent color
  let fillColor = theme.timerFill;
  if (isCounting) {
    if (remaining <= 1.2) {
      fillColor = theme.timerUrgent;
    } else if (remaining <= 2.5) {
      fillColor = theme.timerWarn;
    }
  }

  // Label & Big Tabular Countdown Number row
  const rowY = y + (isVertical ? 76 : 44);
  ctx.textBaseline = 'middle';

  let statusText = `TIMER · ${total} SECONDS`;
  if (state.phase === 'statement') {
    statusText = 'QUESTION';
  } else if (state.phase === 'option') {
    const activeOpt = state.slide.options[state.activeOptionIndex];
    statusText = activeOpt ? `OPTION ${activeOpt.key}` : 'OPTIONS';
  } else if (state.phase === 'countdown') {
    statusText = 'TIME TO ANSWER';
  }

  ctx.textAlign = 'left';
  ctx.fillStyle = isCounting ? fillColor : theme.metaText;
  ctx.font = `700 ${isVertical ? 32 : 26}px "Plus Jakarta Sans", sans-serif`;
  ctx.fillText(statusText, x, rowY);

  // Tabular seconds indicator on the right
  const fracPulse = isCounting ? remaining - Math.floor(remaining) : 0;
  const numScale = isCounting && fracPulse > 0.72 ? 1 + (fracPulse - 0.72) * 0.55 : 1;

  ctx.save();
  ctx.translate(x + w, rowY);
  ctx.scale(numScale, numScale);
  ctx.textAlign = 'right';
  ctx.fillStyle = isCounting ? fillColor : theme.statementText;
  ctx.font = `700 ${isVertical ? 84 : 62}px "JetBrains Mono", monospace`;
  ctx.fillText(`${displaySec}s`, 0, 0);
  ctx.restore();

  // Horizontal Countdown Progress Track
  const trackH = isVertical ? 34 : 26;
  const trackY = rowY + (isVertical ? 72 : 52);

  drawRoundedRect(ctx, x, trackY, w, trackH, trackH / 2);
  ctx.fillStyle = theme.timerTrack;
  ctx.fill();

  const fillW = w * fraction;
  if (fillW > 2) {
    drawRoundedRect(ctx, x, trackY, Math.max(trackH, fillW), trackH, trackH / 2);
    ctx.fillStyle = fillColor;
    ctx.fill();
  }

  // Tick markers for each second along the bar
  if (total <= 12) {
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    for (let s = 1; s < total; s++) {
      const tx = x + (w * s) / total;
      ctx.fillRect(tx - 1.5, trackY + 6, 3, trackH - 12);
    }
  }

  ctx.restore();
}
