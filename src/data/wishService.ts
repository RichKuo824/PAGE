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
  type Timestamp,
} from 'firebase/firestore';
import {
  OperationType,
  db,
  extractFirestoreCode,
  handleFirestoreError,
} from '../lib/firebase';
import {
  MAX_WISH_COUNT,
  MAX_WISH_LENGTH,
  clampWishText,
  deriveSignVisuals,
  makeOpaqueWishKey,
  type WishStar,
} from './wishStars';

export const WISHES_COLLECTION = 'wishes';

interface RawWishDoc {
  text?: unknown;
  createdAt?: unknown;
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

function mapDocToWishStar(
  docId: string,
  data: RawWishDoc,
  currentUserUid: string | null,
  usedSlots?: Set<number>,
): WishStar | null {
  if (typeof data.text !== 'string') return null;
  const trimmed = data.text.trim();
  if (!trimmed) return null;

  const opaqueId = makeOpaqueWishKey(docId);
  const visuals = deriveSignVisuals(docId, usedSlots);

  return {
    id: opaqueId,
    text: clampWishText(trimmed, MAX_WISH_LENGTH),
    createdAt: toMillis(data.createdAt),
    xPct: visuals.xPct,
    yPct: visuals.yPct,
    signColor: visuals.signColor,
    tiltDeg: visuals.tiltDeg,
    isMine: Boolean(currentUserUid && docId === currentUserUid),
  };
}

/**
 * Subscribes to the latest 20 public wishes ordered by server timestamp descending.
 * Never writes inside onSnapshot and bounds the query with limit(20).
 */
export function subscribePublicWishes(
  currentUserUid: string | null,
  onData: (wishes: WishStar[]) => void,
  onError: (error: unknown) => void,
): () => void {
  const wishesQuery = query(
    collection(db, WISHES_COLLECTION),
    orderBy('createdAt', 'desc'),
    limit(MAX_WISH_COUNT),
  );

  return onSnapshot(
    wishesQuery,
    (snapshot) => {
      const usedSlots = new Set<number>();
      const docs = snapshot.docs.slice().reverse(); // oldest -> newest for canopy layout
      const mapped: WishStar[] = [];

      for (const snap of docs) {
        const item = mapDocToWishStar(
          snap.id,
          snap.data() as RawWishDoc,
          currentUserUid,
          usedSlots,
        );
        if (item) mapped.push(item);
      }

      onData(mapped);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, WISHES_COLLECTION);
      } catch (wrapped) {
        onError(wrapped);
      }
    },
  );
}

/**
 * Checks once on sign-in whether the signed-in user already has a wish document
 * (handles the case where >20 newer wishes pushed theirs out of the public top-20 view).
 */
export async function fetchMyCloudWish(uid: string): Promise<WishStar | null> {
  const path = `${WISHES_COLLECTION}/${uid}`;
  try {
    const snap = await getDoc(doc(db, WISHES_COLLECTION, uid));
    if (!snap.exists()) return null;
    return mapDocToWishStar(snap.id, snap.data() as RawWishDoc, uid);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

/**
 * Creates the signed-in user's single wish document in `wishes/{uid}`.
 * Stores ONLY `text` (1-40 chars) and `createdAt` (serverTimestamp).
 */
export async function submitCloudWish(
  uid: string,
  rawText: string,
): Promise<WishStar> {
  const trimmed = rawText.trim();
  if (!trimmed) {
    throw new Error('EMPTY_WISH');
  }
  const safeText = clampWishText(trimmed, MAX_WISH_LENGTH);
  if (!safeText.trim()) {
    throw new Error('EMPTY_WISH');
  }

  const path = `${WISHES_COLLECTION}/${uid}`;
  const payload = {
    text: safeText,
    createdAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, WISHES_COLLECTION, uid), payload);
    const visuals = deriveSignVisuals(uid);
    return {
      id: makeOpaqueWishKey(uid),
      text: safeText,
      createdAt: Date.now(),
      xPct: visuals.xPct,
      yPct: visuals.yPct,
      signColor: visuals.signColor,
      tiltDeg: visuals.tiltDeg,
      isMine: true,
    };
  } catch (error) {
    const code = extractFirestoreCode(error);
    console.error('Failed to submit cloud wish:', code);
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

/**
 * Deletes the signed-in user's own wish document from `wishes/{uid}`.
 */
export async function deleteCloudWish(uid: string): Promise<void> {
  const path = `${WISHES_COLLECTION}/${uid}`;
  try {
    await deleteDoc(doc(db, WISHES_COLLECTION, uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function getFriendlyWishErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message === 'EMPTY_WISH') {
    return '請先輸入新年願望內容，不能只留空白。';
  }
  const code = extractFirestoreCode(error);
  const rawMsg = error instanceof Error ? error.message : String(error);

  if (code === 'permission-denied') {
    return '沒有寫入權限（可能已留過一則願望，或帳號尚未驗證 Email）。若已留言，請先刪除原本的願望再重新許願。';
  }
  if (code === 'unavailable' || rawMsg.includes('the client is offline')) {
    return '目前無法連線到雲端資料庫，請檢查網路或稍後再試。';
  }
  if (code === 'resource-exhausted') {
    return '雲端免費讀寫額度已達今日上限（太平洋時間午夜重置），請明天再試。';
  }
  if (code === 'auth/popup-closed-by-user') {
    return '已取消 Google 登入視窗。';
  }
  if (code === 'auth/popup-blocked') {
    return '瀏覽器攔截了登入視窗，請允許彈出視窗後再試。';
  }
  if (code === 'auth/unauthorized-domain') {
    return '目前網域尚未加入 Firebase Authentication 授權網域，請至 Firebase Console 設定。';
  }
  if (code === 'auth/operation-not-allowed') {
    return 'Firebase 尚未啟用 Google 登入，請至 Firebase Console 啟用。';
  }
  return '雲端操作失敗，請稍後再試。';
}
