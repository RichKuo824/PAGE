import {doc, getDoc, serverTimestamp, setDoc} from 'firebase/firestore';
import {
  OperationType,
  db,
  extractFirestoreCode,
  handleFirestoreError,
} from '../lib/firebase';
import type {SpawnOreKind} from '../components/SpawnerSprites';

export const BACKPACK_COLLECTION = 'playerBackpacks';

export interface PlayerLootStats {
  xp: number;
  kills: number;
  ores: Record<SpawnOreKind, number>;
}

export const DEFAULT_LOOT_STATS: PlayerLootStats = {
  xp: 0,
  kills: 0,
  ores: {coal: 0, iron: 0, gold: 0, diamond: 0, emerald: 0},
};

function clampInt(value: unknown, max: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(max, Math.floor(value)));
}

export function sanitizeLootStats(raw: unknown): PlayerLootStats {
  if (!raw || typeof raw !== 'object') return {...DEFAULT_LOOT_STATS, ores: {...DEFAULT_LOOT_STATS.ores}};
  const p = raw as Partial<PlayerLootStats>;
  return {
    xp: clampInt(p.xp, 10000000),
    kills: clampInt(p.kills, 1000000),
    ores: {
      coal: clampInt(p.ores?.coal, 1000000),
      iron: clampInt(p.ores?.iron, 1000000),
      gold: clampInt(p.ores?.gold, 1000000),
      diamond: clampInt(p.ores?.diamond, 1000000),
      emerald: clampInt(p.ores?.emerald, 1000000),
    },
  };
}

/**
 * Merges local and cloud stats by taking the higher count per field so neither
 * previously saved cloud progress nor freshly collected local loot is lost.
 */
export function mergeLootStats(
  local: PlayerLootStats,
  cloud: PlayerLootStats,
): PlayerLootStats {
  return {
    xp: Math.max(local.xp, cloud.xp),
    kills: Math.max(local.kills, cloud.kills),
    ores: {
      coal: Math.max(local.ores.coal, cloud.ores.coal),
      iron: Math.max(local.ores.iron, cloud.ores.iron),
      gold: Math.max(local.ores.gold, cloud.ores.gold),
      diamond: Math.max(local.ores.diamond, cloud.ores.diamond),
      emerald: Math.max(local.ores.emerald, cloud.ores.emerald),
    },
  };
}

export function areLootStatsEqual(
  a: PlayerLootStats,
  b: PlayerLootStats,
): boolean {
  return (
    a.xp === b.xp &&
    a.kills === b.kills &&
    a.ores.coal === b.ores.coal &&
    a.ores.iron === b.ores.iron &&
    a.ores.gold === b.ores.gold &&
    a.ores.diamond === b.ores.diamond &&
    a.ores.emerald === b.ores.emerald
  );
}

/**
 * One-time read on sign-in to restore the player's saved Adventure Backpack.
 */
export async function fetchCloudBackpack(
  uid: string,
): Promise<PlayerLootStats | null> {
  const path = `${BACKPACK_COLLECTION}/${uid}`;
  try {
    const snap = await getDoc(doc(db, BACKPACK_COLLECTION, uid));
    if (!snap.exists()) return null;
    return sanitizeLootStats(snap.data());
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

/**
 * Saves strictly sanitized backpack stats for the authenticated owner.
 */
export async function saveCloudBackpack(
  uid: string,
  stats: PlayerLootStats,
): Promise<void> {
  const safe = sanitizeLootStats(stats);
  const path = `${BACKPACK_COLLECTION}/${uid}`;
  try {
    await setDoc(doc(db, BACKPACK_COLLECTION, uid), {
      xp: safe.xp,
      kills: safe.kills,
      ores: {
        coal: safe.ores.coal,
        iron: safe.ores.iron,
        gold: safe.ores.gold,
        diamond: safe.ores.diamond,
        emerald: safe.ores.emerald,
      },
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function getFriendlyBackpackError(error: unknown): string {
  const code = extractFirestoreCode(error);
  if (code === 'permission-denied') {
    return '背包雲端同步被拒絕（請確認帳號已驗證 Email）。';
  }
  if (code === 'unavailable') {
    return '雲端未連線，背包暫時存在本機。';
  }
  if (code === 'resource-exhausted') {
    return '今日雲端額度已達上限，背包暫時存在本機。';
  }
  return '背包同步失敗，稍後會再嘗試。';
}
