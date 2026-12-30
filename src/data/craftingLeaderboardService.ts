import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  type Timestamp,
} from 'firebase/firestore';
import {
  OperationType,
  db,
  extractFirestoreCode,
  handleFirestoreError,
} from '../lib/firebase';
import {clampWishText, makeOpaqueWishKey} from './wishStars';

export const LEADERBOARD_COLLECTION = 'craftingLeaderboard';
export const MAX_LEADERBOARD_COUNT = 20;
export const MAX_NICKNAME_LENGTH = 16;
export const MIN_CRAFTING_TIME_MS = 3000;
export const MAX_CRAFTING_TIME_MS = 3600000;

export interface CraftingScoreEntry {
  id: string; // Opaque client key (never a raw Firebase UID)
  nickname: string;
  bestTimeMs: number;
  completedAt: number;
  isMine: boolean;
}

export interface SubmitScoreResult {
  status: 'saved_new' | 'saved_pb' | 'not_faster' | 'too_fast';
  bestTimeMs: number;
}

interface RawScoreDoc {
  nickname?: unknown;
  bestTimeMs?: unknown;
  completedAt?: unknown;
}

export function sanitizeNickname(raw: string): string {
  const clamped = clampWishText(raw.trim(), MAX_NICKNAME_LENGTH).trim();
  return clamped.length > 0 ? clamped : '冒險家';
}

export function formatElapsedMs(ms: number): string {
  const safe = Math.max(0, Math.floor(ms));
  const totalTenths = Math.floor(safe / 100);
  const tenths = totalTenths % 10;
  const totalSeconds = Math.floor(totalTenths / 10);
  const seconds = totalSeconds % 60;
  const minutes = Math.floor(totalSeconds / 60);
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}.${tenths}`;
}

function toMillis(value: unknown): number {
  if (
    value &&
    typeof value === 'object' &&
    'toMillis' in value &&
    typeof (value as Timestamp).toMillis === 'function'
  ) {
    return (value as Timestamp).toMillis();
  }
  return Date.now();
}

function mapDocToEntry(
  docId: string,
  data: RawScoreDoc,
  currentUserUid: string | null,
): CraftingScoreEntry | null {
  if (typeof data.nickname !== 'string' || typeof data.bestTimeMs !== 'number') {
    return null;
  }
  const safeNick = sanitizeNickname(data.nickname);
  const safeMs = Math.round(data.bestTimeMs);
  if (safeMs < MIN_CRAFTING_TIME_MS || safeMs > MAX_CRAFTING_TIME_MS) return null;

  return {
    id: makeOpaqueWishKey(`craft:${docId}`),
    nickname: safeNick,
    bestTimeMs: safeMs,
    completedAt: toMillis(data.completedAt),
    isMine: Boolean(currentUserUid && docId === currentUserUid),
  };
}

/**
 * Live bounded subscription to the top 20 fastest Crafting Trial records.
 */
export function subscribeCraftingLeaderboard(
  currentUserUid: string | null,
  onData: (entries: CraftingScoreEntry[]) => void,
  onError: (error: unknown) => void,
): () => void {
  const q = query(
    collection(db, LEADERBOARD_COLLECTION),
    orderBy('bestTimeMs', 'asc'),
    limit(MAX_LEADERBOARD_COUNT),
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items: CraftingScoreEntry[] = [];
      for (const snap of snapshot.docs) {
        const entry = mapDocToEntry(
          snap.id,
          snap.data() as RawScoreDoc,
          currentUserUid,
        );
        if (entry) items.push(entry);
      }
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, LEADERBOARD_COLLECTION);
      } catch (wrapped) {
        onError(wrapped);
      }
    },
  );
}

/**
 * One-time fetch on sign-in to read the player's own best record (even past rank 20).
 */
export async function fetchMyCraftingScore(
  uid: string,
): Promise<CraftingScoreEntry | null> {
  const path = `${LEADERBOARD_COLLECTION}/${uid}`;
  try {
    const snap = await getDoc(doc(db, LEADERBOARD_COLLECTION, uid));
    if (!snap.exists()) return null;
    return mapDocToEntry(snap.id, snap.data() as RawScoreDoc, uid);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

/**
 * Saves a finished 7-recipe speedrun if it is the player's first score or a new PB.
 */
export async function submitCraftingScore(
  uid: string,
  nickname: string,
  elapsedMs: number,
): Promise<SubmitScoreResult> {
  const roundedMs = Math.round(elapsedMs);
  if (roundedMs < MIN_CRAFTING_TIME_MS) {
    return {status: 'too_fast', bestTimeMs: roundedMs};
  }
  const clampedMs = Math.min(MAX_CRAFTING_TIME_MS, roundedMs);
  const safeNick = sanitizeNickname(nickname);
  const path = `${LEADERBOARD_COLLECTION}/${uid}`;
  const ref = doc(db, LEADERBOARD_COLLECTION, uid);

  try {
    const existingSnap = await getDoc(ref);
    if (!existingSnap.exists()) {
      await setDoc(ref, {
        nickname: safeNick,
        bestTimeMs: clampedMs,
        completedAt: serverTimestamp(),
      });
      return {status: 'saved_new', bestTimeMs: clampedMs};
    }

    const existingData = existingSnap.data() as RawScoreDoc;
    const prevMs =
      typeof existingData.bestTimeMs === 'number'
        ? Math.round(existingData.bestTimeMs)
        : MAX_CRAFTING_TIME_MS;

    if (clampedMs > prevMs) {
      return {status: 'not_faster', bestTimeMs: prevMs};
    }

    await updateDoc(ref, {
      nickname: safeNick,
      bestTimeMs: clampedMs,
      completedAt: serverTimestamp(),
    });
    return {status: 'saved_pb', bestTimeMs: clampedMs};
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Updates only the player's nickname while keeping their existing bestTimeMs unchanged.
 */
export async function updateCraftingNickname(
  uid: string,
  nickname: string,
): Promise<boolean> {
  const safeNick = sanitizeNickname(nickname);
  const path = `${LEADERBOARD_COLLECTION}/${uid}`;
  const ref = doc(db, LEADERBOARD_COLLECTION, uid);
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) return false;
    const data = snap.data() as RawScoreDoc;
    const prevMs =
      typeof data.bestTimeMs === 'number' ? Math.round(data.bestTimeMs) : null;
    if (prevMs === null) return false;

    await updateDoc(ref, {
      nickname: safeNick,
      bestTimeMs: prevMs,
      completedAt: serverTimestamp(),
    });
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCraftingScore(uid: string): Promise<void> {
  const path = `${LEADERBOARD_COLLECTION}/${uid}`;
  try {
    await deleteDoc(doc(db, LEADERBOARD_COLLECTION, uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function getFriendlyLeaderboardError(error: unknown): string {
  const code = extractFirestoreCode(error);
  if (code === 'permission-denied') {
    return '無法更新排行榜成績（請確認帳號已驗證 Email，且僅能更新較快的紀錄）。';
  }
  if (code === 'unavailable') {
    return '目前無法連線排行榜，請稍後再試。';
  }
  if (code === 'resource-exhausted') {
    return '今日雲端讀寫額度已達上限，請明天再試。';
  }
  return '排行榜同步失敗，請稍後再試。';
}
