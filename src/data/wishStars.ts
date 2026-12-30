import {clampTextByGraphemes, countGraphemes} from './postcardData';

export const WISH_STORAGE_KEY = 'gdgoc_newyear_wishes_v1';
export const MAX_WISH_COUNT = 20;
export const MAX_WISH_LENGTH = 40;

export type SignColorId =
  | 'oak'
  | 'cherry'
  | 'spruce'
  | 'birch'
  | 'warped'
  | 'crimson'
  | 'bamboo'
  | 'mangrove';

export interface SignColorPalette {
  id: SignColorId;
  label: string;
  base: string;
  top: string;
  bottom: string;
  border: string;
  line: string;
}

export const SIGN_COLOR_PALETTES: SignColorPalette[] = [
  {
    id: 'oak',
    label: '橡木告示牌',
    base: '#c79f63',
    top: '#dec08c',
    bottom: '#9c7742',
    border: '#523b1e',
    line: '#4a3319',
  },
  {
    id: 'cherry',
    label: '櫻花木告示牌',
    base: '#e8abc0',
    top: '#f5cddb',
    bottom: '#c77f99',
    border: '#693448',
    line: '#5c2a3c',
  },
  {
    id: 'spruce',
    label: '雲杉木告示牌',
    base: '#8c6642',
    top: '#a88159',
    bottom: '#69482c',
    border: '#382515',
    line: '#2e1d10',
  },
  {
    id: 'birch',
    label: '樺木告示牌',
    base: '#e3d5aa',
    top: '#f2e8c7',
    bottom: '#bfa978',
    border: '#63563a',
    line: '#54472c',
  },
  {
    id: 'warped',
    label: '扭曲木告示牌',
    base: '#40a89b',
    top: '#67c7ba',
    bottom: '#2c7a70',
    border: '#19453f',
    line: '#133833',
  },
  {
    id: 'crimson',
    label: '緋紅木告示牌',
    base: '#a34866',
    top: '#c46c88',
    bottom: '#782f48',
    border: '#451827',
    line: '#fff2f6',
  },
  {
    id: 'bamboo',
    label: '竹木告示牌',
    base: '#dec15b',
    top: '#f0d884',
    bottom: '#b59738',
    border: '#5c4b14',
    line: '#47390c',
  },
  {
    id: 'mangrove',
    label: '紅樹林木告示牌',
    base: '#a34b42',
    top: '#c26c63',
    bottom: '#7a312a',
    border: '#471a16',
    line: '#fff0ed',
  },
];

export function getSignPalette(colorId?: SignColorId): SignColorPalette {
  if (colorId) {
    const found = SIGN_COLOR_PALETTES.find((p) => p.id === colorId);
    if (found) return found;
  }
  return SIGN_COLOR_PALETTES[0];
}

export interface WishStar {
  id: string; // Opaque client key (never a raw Firebase UID)
  text: string;
  createdAt: number;
  xPct: number; // 8..92 across the tree canopy
  yPct: number; // 22..68 hanging beneath canopy branches
  signColor: SignColorId;
  tiltDeg: number; // -7..7
  isMine?: boolean;
}

// 20 natural hanging positions across the wishing tree canopy (left, center, right branches)
const TREE_SIGN_SLOTS: Array<{xPct: number; yPct: number}> = [
  {xPct: 11, yPct: 48},
  {xPct: 21, yPct: 34},
  {xPct: 31, yPct: 54},
  {xPct: 41, yPct: 28},
  {xPct: 51, yPct: 44},
  {xPct: 61, yPct: 29},
  {xPct: 71, yPct: 53},
  {xPct: 81, yPct: 33},
  {xPct: 90, yPct: 49},
  {xPct: 16, yPct: 63},
  {xPct: 26, yPct: 41},
  {xPct: 36, yPct: 65},
  {xPct: 46, yPct: 61},
  {xPct: 57, yPct: 60},
  {xPct: 67, yPct: 40},
  {xPct: 77, yPct: 64},
  {xPct: 86, yPct: 58},
  {xPct: 29, yPct: 24},
  {xPct: 52, yPct: 24},
  {xPct: 73, yPct: 25},
];

export function pickStarPosition(indexSeed: number): {xPct: number; yPct: number} {
  return TREE_SIGN_SLOTS[Math.abs(indexSeed) % TREE_SIGN_SLOTS.length];
}

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

/**
 * Produces an opaque, non-reversible client key so raw Firebase UIDs
 * never appear in React keys, DOM attributes, or visible text.
 */
export function makeOpaqueWishKey(rawSeed: string): string {
  const h1 = hashString(rawSeed).toString(16).padStart(8, '0');
  const h2 = hashString(`tree:${rawSeed}:2027`).toString(16).padStart(8, '0');
  return `sign-${h1}${h2}`;
}

export function deriveSignVisuals(
  rawSeed: string,
  usedSlotIndices?: Set<number>,
): {
  signColor: SignColorId;
  xPct: number;
  yPct: number;
  tiltDeg: number;
  slotIndex: number;
} {
  const h = hashString(rawSeed);
  const hAlt = hashString(`alt:${rawSeed}`);
  let slotIndex = h % TREE_SIGN_SLOTS.length;

  if (usedSlotIndices && usedSlotIndices.size < TREE_SIGN_SLOTS.length) {
    while (usedSlotIndices.has(slotIndex)) {
      slotIndex = (slotIndex + 1) % TREE_SIGN_SLOTS.length;
    }
    usedSlotIndices.add(slotIndex);
  }

  const baseSlot = TREE_SIGN_SLOTS[slotIndex];
  const jitterX = Math.round((((hAlt % 33) - 16) / 10) * 10) / 10;
  const jitterY = Math.round(((((hAlt >>> 5) % 35) - 17) / 10) * 10) / 10;
  const xPct = Math.max(8, Math.min(92, Math.round((baseSlot.xPct + jitterX) * 10) / 10));
  const yPct = Math.max(22, Math.min(68, Math.round((baseSlot.yPct + jitterY) * 10) / 10));
  const signColor = SIGN_COLOR_PALETTES[(h >>> 4) % SIGN_COLOR_PALETTES.length].id;
  const tiltDeg = ((h >>> 8) % 13) - 6;

  return {signColor, xPct, yPct, tiltDeg, slotIndex};
}

/**
 * Counts Unicode code points (matching Firestore Rules `string.size()` behavior).
 */
export function countWishCodePoints(text: string): number {
  return Array.from(text).length;
}

/**
 * Clamps input so both grapheme count AND Unicode code point length stay <= MAX_WISH_LENGTH.
 * Ensures 100% validation synchronicity with firebase-blueprint.json & firestore.rules.
 */
export function clampWishText(raw: string, max: number = MAX_WISH_LENGTH): string {
  const graphemeClamped = clampTextByGraphemes(raw, max);
  const points = Array.from(graphemeClamped);
  if (points.length <= max) return graphemeClamped;
  return points.slice(0, max).join('');
}

export function getWishCharCount(text: string): number {
  return Math.max(countGraphemes(text), countWishCodePoints(text));
}

export function createWishStar(
  rawText: string,
  existing: WishStar[],
): WishStar | null {
  const trimmed = rawText.trim();
  if (!trimmed) return null;

  const safeText = clampWishText(trimmed, MAX_WISH_LENGTH);
  if (!safeText.trim()) return null;

  // Pick a random unoccupied branch slot across the wishing tree
  const usedSlots = new Set(existing.map((w) => `${w.xPct},${w.yPct}`));
  const openSlots = TREE_SIGN_SLOTS.filter(
    (s) => !usedSlots.has(`${s.xPct},${s.yPct}`),
  );
  const pool = openSlots.length > 0 ? openSlots : TREE_SIGN_SLOTS;
  const baseSlot = pool[Math.floor(Math.random() * pool.length)];

  // Slight organic jitter within safe tree canopy bounds
  const jitterX = Math.round((Math.random() - 0.5) * 3.2 * 10) / 10;
  const jitterY = Math.round((Math.random() - 0.5) * 4 * 10) / 10;
  const xPct = Math.max(8, Math.min(92, baseSlot.xPct + jitterX));
  const yPct = Math.max(22, Math.min(68, baseSlot.yPct + jitterY));

  // Pick a random wood sign color, avoiding the exact same color as the previous sign when possible
  const lastColor = existing[existing.length - 1]?.signColor;
  const colorPool =
    lastColor && SIGN_COLOR_PALETTES.length > 1
      ? SIGN_COLOR_PALETTES.filter((c) => c.id !== lastColor)
      : SIGN_COLOR_PALETTES;
  const chosenColor = colorPool[Math.floor(Math.random() * colorPool.length)].id;

  const tiltDeg = Math.round((Math.random() - 0.5) * 14);

  return {
    id: `wish-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    text: safeText,
    createdAt: Date.now(),
    xPct,
    yPct,
    signColor: chosenColor,
    tiltDeg,
    isMine: true,
  };
}

export function appendWishStar(
  existing: WishStar[],
  newStar: WishStar,
): WishStar[] {
  const next = [...existing, newStar];
  if (next.length <= MAX_WISH_COUNT) return next;
  return next.slice(next.length - MAX_WISH_COUNT);
}

export function loadWishStars(): WishStar[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(WISH_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    const valid: WishStar[] = [];
    for (const item of parsed) {
      if (
        item &&
        typeof item === 'object' &&
        typeof (item as WishStar).id === 'string' &&
        typeof (item as WishStar).text === 'string' &&
        (item as WishStar).text.trim().length > 0 &&
        typeof (item as WishStar).createdAt === 'number'
      ) {
        const rawItem = item as Partial<WishStar> & {id: string; text: string; createdAt: number};
        const h = hashString(rawItem.id);
        const fallbackPos = pickStarPosition(valid.length);
        const validColorIds = new Set(SIGN_COLOR_PALETTES.map((p) => p.id));
        const signColor: SignColorId =
          rawItem.signColor && validColorIds.has(rawItem.signColor)
            ? rawItem.signColor
            : SIGN_COLOR_PALETTES[h % SIGN_COLOR_PALETTES.length].id;

        valid.push({
          id: rawItem.id,
          text: clampWishText(rawItem.text.trim(), MAX_WISH_LENGTH),
          createdAt: rawItem.createdAt,
          xPct:
            typeof rawItem.xPct === 'number' &&
            rawItem.xPct >= 6 &&
            rawItem.xPct <= 94
              ? rawItem.xPct
              : fallbackPos.xPct,
          yPct:
            typeof rawItem.yPct === 'number' &&
            rawItem.yPct >= 18 &&
            rawItem.yPct <= 72
              ? rawItem.yPct
              : fallbackPos.yPct,
          signColor,
          tiltDeg:
            typeof rawItem.tiltDeg === 'number' &&
            rawItem.tiltDeg >= -12 &&
            rawItem.tiltDeg <= 12
              ? rawItem.tiltDeg
              : ((h % 13) - 6),
          isMine: true,
        });
      }
      if (valid.length >= MAX_WISH_COUNT) break;
    }
    return valid;
  } catch {
    return [];
  }
}

export function saveWishStars(wishes: WishStar[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      WISH_STORAGE_KEY,
      JSON.stringify(wishes.slice(-MAX_WISH_COUNT)),
    );
  } catch {
    // Ignore storage quota or private-mode restrictions safely
  }
}
