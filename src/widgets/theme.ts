import { loadFont as loadBangers } from '@remotion/google-fonts/Bangers';
import { loadFont as loadComicNeue } from '@remotion/google-fonts/ComicNeue';

export const FONT = '"Segoe UI", "Inter", Arial, sans-serif';
/** manga lettering (narration boxes, labels) */
export const LETTER_FONT = `${loadComicNeue('normal', { weights: ['700'], subsets: ['latin'] }).fontFamily}, "Comic Sans MS", sans-serif`;
/** manga sound effects / impact text */
export const SFX_FONT = `${loadBangers('normal', { weights: ['400'], subsets: ['latin'] }).fontFamily}, Impact, sans-serif`;

export const ACCENT = '#5cc8ff';
export const GOLD = '#f5c542';
export const RED = '#ff4d5e';
export const PURPLE = '#a46bff';
export const PINK = '#ff5ea8';

export const INK = '#111111';
export const PAPER = '#f4f1ea';
/** the single spot colour used in manga style (SFX, highlights) */
export const MANGA_SPOT = '#d6262f';

export const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
export const easeOutCubic = (x: number) => 1 - Math.pow(1 - x, 3);
