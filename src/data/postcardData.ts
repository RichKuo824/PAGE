export const POSTCARD_WIDTH = 1500;
export const POSTCARD_HEIGHT = 1000;
export const MAX_STICKERS = 12;
export const MAX_BLESSING_LENGTH = 40;
export const MAX_BACK_MESSAGE_LENGTH = 120;
export const MAX_RECIPIENT_LENGTH = 24;

export type BackgroundId =
  | 'fireworks'
  | 'city'
  | 'fuji'
  | 'aurora'
  | 'mc-cherry'
  | 'mc-end'
  | 'mc-ocean'
  | 'mc-village';

export interface PostcardBackgroundOption {
  id: BackgroundId;
  label: string;
  group: 'scenery' | 'minecraft';
}

export const POSTCARD_BACKGROUNDS: PostcardBackgroundOption[] = [
  {id: 'fireworks', label: '煙火夜空', group: 'scenery'},
  {id: 'city', label: '城市夜景', group: 'scenery'},
  {id: 'fuji', label: '富士山日出', group: 'scenery'},
  {id: 'aurora', label: '極光雪夜', group: 'scenery'},
  {id: 'mc-cherry', label: '麥塊櫻花谷', group: 'minecraft'},
  {id: 'mc-end', label: '麥塊終界星空', group: 'minecraft'},
  {id: 'mc-ocean', label: '麥塊海底神殿', group: 'minecraft'},
  {id: 'mc-village', label: '麥塊燈籠雪村', group: 'minecraft'},
];

export type StickerId =
  | 'red-envelope'
  | 'firecracker'
  | 'lantern'
  | 'star'
  | 'heart'
  | 'firework'
  | 'mc-axolotl'
  | 'mc-bee'
  | 'mc-panda'
  | 'mc-fox'
  | 'mc-cat'
  | 'mc-wolf'
  | 'mc-allay'
  | 'mc-sheep';

export interface PostcardStickerOption {
  id: StickerId;
  label: string;
  group: 'newyear' | 'minecraft';
}

export const POSTCARD_STICKERS: PostcardStickerOption[] = [
  {id: 'red-envelope', label: '紅包', group: 'newyear'},
  {id: 'firecracker', label: '鞭炮', group: 'newyear'},
  {id: 'lantern', label: '燈籠', group: 'newyear'},
  {id: 'star', label: '星星', group: 'newyear'},
  {id: 'heart', label: '愛心', group: 'newyear'},
  {id: 'firework', label: '煙火', group: 'newyear'},
  {id: 'mc-axolotl', label: '美西螈', group: 'minecraft'},
  {id: 'mc-bee', label: '蜜蜂', group: 'minecraft'},
  {id: 'mc-panda', label: '熊貓', group: 'minecraft'},
  {id: 'mc-fox', label: '狐狸', group: 'minecraft'},
  {id: 'mc-cat', label: '小貓', group: 'minecraft'},
  {id: 'mc-wolf', label: '小狼', group: 'minecraft'},
  {id: 'mc-allay', label: '悅靈', group: 'minecraft'},
  {id: 'mc-sheep', label: '小綿羊', group: 'minecraft'},
];

export type BlessingFontId = 'pixel' | 'serif' | 'sans';

export interface BlessingFontOption {
  id: BlessingFontId;
  label: string;
  family: string;
  canvasFamily: string;
}

export const BLESSING_FONTS: BlessingFontOption[] = [
  {
    id: 'pixel',
    label: '麥塊像素',
    family: '"DotGothic16", "Noto Sans TC", sans-serif',
    canvasFamily: '"DotGothic16", "Noto Sans TC", "Apple Color Emoji", "Segoe UI Emoji", sans-serif',
  },
  {
    id: 'serif',
    label: '典雅明體',
    family: '"Noto Serif TC", serif',
    canvasFamily: '"Noto Serif TC", "Noto Sans TC", "Apple Color Emoji", "Segoe UI Emoji", serif',
  },
  {
    id: 'sans',
    label: '圓潤黑體',
    family: '"Noto Sans TC", sans-serif',
    canvasFamily: '"Noto Sans TC", "Apple Color Emoji", "Segoe UI Emoji", sans-serif',
  },
];

export interface BlessingColorOption {
  id: string;
  label: string;
  value: string;
  stroke: string;
}

export const BLESSING_COLORS: BlessingColorOption[] = [
  {id: 'gold', label: '璀璨金', value: '#ffe07d', stroke: 'rgba(34, 21, 5, 0.72)'},
  {id: 'snow', label: '純淨白', value: '#fffaf0', stroke: 'rgba(20, 24, 38, 0.68)'},
  {id: 'coral', label: '喜氣紅', value: '#ff6e63', stroke: 'rgba(46, 12, 10, 0.72)'},
  {id: 'mint', label: '翡翠綠', value: '#7ef0a2', stroke: 'rgba(11, 40, 22, 0.72)'},
];

export const SAMPLE_BLESSINGS: string[] = [
  '2027 新年快樂！願每天都像挖到鑽石一樣閃閃發光 ✨',
  '新的一年平安順心，和好朋友一起蓋出理想的小世界 🏡',
  '祝福學業進步、健康滿血，把每個小目標都順利破關 🎮',
];

export interface PlacedSticker {
  uid: string;
  stickerId: StickerId;
  x: number; // 0..1500
  y: number; // 0..1000
  scale: number; // 0.5..2.0
  rotation: number; // -180..180 deg
}

export interface PostcardFrontState {
  backgroundId: BackgroundId;
  blessing: string;
  fontId: BlessingFontId;
  colorId: string;
  stickers: PlacedSticker[];
}

export interface PostcardBackState {
  message: string;
  recipient: string;
  fontId: BlessingFontId;
}

/**
 * Counts user-perceived characters (keeps emoji & surrogate pairs intact).
 */
export function splitGraphemes(text: string): string[] {
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    const seg = new Intl.Segmenter('zh-Hant', {granularity: 'grapheme'});
    return Array.from(seg.segment(text), (part) => part.segment);
  }
  return Array.from(text);
}

export function clampTextByGraphemes(text: string, maxLen: number): string {
  const parts = splitGraphemes(text);
  if (parts.length <= maxLen) return text;
  return parts.slice(0, maxLen).join('');
}

export function countGraphemes(text: string): number {
  return splitGraphemes(text).length;
}
