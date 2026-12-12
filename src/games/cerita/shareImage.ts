import type { Season } from '../../core/types';
import { bylineOf, storyText, type Kalimat } from './logic';

/**
 * Gambar cerita untuk dibagikan (1080×1350, rasio feed). Pola dari Dua Cerita: canvas → PNG → Web Share,
 * dengan cadangan unduh. Cerita panjang dikecilkan hurufnya; kalau tetap tidak muat, dipotong dengan "…".
 */
const W = 1080;
const H = 1350;
const PAD = 90;

const THEME: Record<Season, { from: string; to: string; ink: string; soft: string; gold: string }> = {
  natal: { from: '#1f5e3b', to: '#143f28', ink: '#fff8e8', soft: '#cfe3d4', gold: '#e9b96e' },
  paskah: { from: '#fff3d6', to: '#e6d9f7', ink: '#3a2a55', soft: '#6b5a86', gold: '#b7791f' },
};
const SERIF = 'Fraunces, Georgia, serif';
const SANS = 'Nunito, system-ui, sans-serif';

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(/\s+/)) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

export interface StoryForImage {
  title: string;
  season: Season;
  at: number;
  lines: Kalimat[];
}

export async function renderStoryImage(story: StoryForImage): Promise<Blob> {
  await Promise.all([document.fonts.load(`700 64px Fraunces`), document.fonts.load(`600 36px Fraunces`), document.fonts.load(`800 30px Nunito`)]).catch(
    () => undefined,
  );
  const t = THEME[story.season];
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  const bg = ctx.createLinearGradient(0, 0, W * 0.4, H);
  bg.addColorStop(0, t.from);
  bg.addColorStop(1, t.to);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = t.gold;
  ctx.fillRect(0, 0, W, 14);

  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = t.soft;
  ctx.font = `800 28px ${SANS}`;
  const date = new Date(story.at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
  ctx.fillText(`FamFancy · ${date}`, PAD, 110);

  ctx.fillStyle = t.ink;
  ctx.font = `700 64px ${SERIF}`;
  const titleLines = wrap(ctx, story.title, W - PAD * 2).slice(0, 2);
  titleLines.forEach((l, i) => ctx.fillText(l, PAD, 190 + i * 74));
  let y = 190 + titleLines.length * 74 + 30;

  // Isi cerita: cari ukuran huruf terbesar yang muat.
  const body = story.lines.map((l) => l.text).join(' ');
  const bottom = H - 190;
  let size = 40;
  let rows: string[] = [];
  for (; size >= 24; size -= 2) {
    ctx.font = `600 ${size}px ${SERIF}`;
    rows = wrap(ctx, body, W - PAD * 2);
    if (y + rows.length * size * 1.5 <= bottom) break;
  }
  const maxRows = Math.floor((bottom - y) / (size * 1.5));
  if (rows.length > maxRows) rows = [...rows.slice(0, maxRows - 1), `${rows[maxRows - 1].replace(/\s+\S*$/, '')} …`];
  ctx.globalAlpha = 0.95;
  for (const r of rows) {
    y += size * 1.5;
    ctx.fillText(r, PAD, y);
  }
  ctx.globalAlpha = 1;

  ctx.fillStyle = t.soft;
  ctx.font = `700 30px ${SANS}`;
  const by = wrap(ctx, bylineOf(story.lines, 5), W - PAD * 2).slice(0, 2);
  by.forEach((l, i) => ctx.fillText(l, PAD, H - 120 + i * 40));
  ctx.fillStyle = t.gold;
  ctx.font = `800 26px ${SANS}`;
  ctx.fillText('Family • Fun • Fellowship', PAD, H - 50);

  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Gagal membuat gambar'))), 'image/png'));
}

export type ShareResult = 'shared' | 'downloaded' | 'cancelled' | 'failed';

/** Bagikan gambar lewat Web Share API (HP); kalau tidak didukung, unduh PNG. */
export async function shareStoryImage(story: StoryForImage): Promise<ShareResult> {
  let blob: Blob;
  try {
    blob = await renderStoryImage(story);
  } catch {
    return 'failed';
  }
  const file = new File([blob], 'cerita-famfancy.png', { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: story.title });
      return 'shared';
    } catch (e) {
      if ((e as DOMException).name === 'AbortError') return 'cancelled';
    }
  }
  const url = URL.createObjectURL(blob);
  Object.assign(document.createElement('a'), { href: url, download: 'cerita-famfancy.png' }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return 'downloaded';
}

/** Salin teks cerita (dengan nama penulis tiap kalimat). */
export async function copyStoryText(story: StoryForImage): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(storyText(story.title, story.lines));
    return true;
  } catch {
    return false;
  }
}
