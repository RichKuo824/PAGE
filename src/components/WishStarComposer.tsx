import {useState} from 'react';
import {
  ArrowUp,
  Check,
  Cloud,
  CloudOff,
  Loader2,
  LogIn,
  LogOut,
  RefreshCw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type {WishSyncMode} from './HeroWishSky';
import {
  MAX_WISH_COUNT,
  MAX_WISH_LENGTH,
  clampWishText,
  getSignPalette,
  getWishCharCount,
  type WishStar,
} from '../data/wishStars';

interface WishStarComposerProps {
  wishes: WishStar[];
  syncMode: WishSyncMode;
  authReady: boolean;
  isSignedIn: boolean;
  myCloudWish: WishStar | null;
  isSubmitting: boolean;
  isDeleting: boolean;
  authBusy: boolean;
  errorMessage: string | null;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onRetryCloud: () => void;
  onAddWish: (text: string) => Promise<WishStar | null>;
  onDeleteWish: (id: string) => Promise<void>;
  onViewInSky: (wishId?: string) => void;
  onClearError: () => void;
}

export function WishStarComposer({
  wishes,
  syncMode,
  authReady,
  isSignedIn,
  myCloudWish,
  isSubmitting,
  isDeleting,
  authBusy,
  errorMessage,
  onSignIn,
  onSignOut,
  onRetryCloud,
  onAddWish,
  onDeleteWish,
  onViewInSky,
  onClearError,
}: WishStarComposerProps) {
  const [input, setInput] = useState('');
  const [lastCreatedId, setLastCreatedId] = useState<string | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);

  const isCloud = syncMode === 'cloud';
  const isLocalFallback = syncMode === 'local' || syncMode === 'error';
  const isConnecting = syncMode === 'connecting';

  const trimmed = input.trim();
  const charCount = getWishCharCount(input);
  const hasExistingCloudWish = isCloud && isSignedIn && myCloudWish !== null;
  const blockedByAuth = isCloud && (!authReady || !isSignedIn);

  const canSubmit =
    trimmed.length > 0 &&
    !isSubmitting &&
    !isConnecting &&
    !blockedByAuth &&
    !hasExistingCloudWish;

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSubmit) return;

    onClearError();
    const created = await onAddWish(trimmed);
    if (!created) return;

    setInput('');
    setLastCreatedId(created.id);
    setShowSuccess(true);
  };

  const newestFirst = [...wishes].reverse();

  return (
    <div className="mc-panel mt-8 p-6 sm:p-8 lg:col-span-12">
      {/* Header row */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
        <div>
          <h3 className="inline-flex items-center gap-2 font-serif text-xl font-semibold text-cocoa">
            <Sparkles className="h-5 w-5 text-milk-accent" aria-hidden="true" />
            <span>新年祈願樹</span>
          </h3>
          <p className="mt-1.5 text-sm leading-[1.7] text-cocoa-muted">
            寫下一個 2027 的新年願望，送出後會變成彩色麥塊告示牌，掛上首頁祈願樹！
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs tabular-nums text-cocoa-muted">
          {isCloud && (
            <>
              <Cloud className="h-3.5 w-3.5 text-milk-accent" aria-hidden="true" />
              <span>雲端共用 · 最新 {wishes.length} / {MAX_WISH_COUNT} 面</span>
            </>
          )}
          {isConnecting && (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              <span>連線雲端中…</span>
            </>
          )}
          {isLocalFallback && (
            <>
              <CloudOff className="h-3.5 w-3.5" aria-hidden="true" />
              <span>本機模式 · {wishes.length} / {MAX_WISH_COUNT} 面</span>
            </>
          )}
        </span>
      </div>

      {/* Honest Cloud / Local Mode & Auth Status Bar */}
      <div className="mc-slot mt-5 flex flex-col gap-3 px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between">
        {isCloud && (
          <>
            <p className="text-xs leading-[1.6] text-cocoa-muted sm:text-sm">
              {isSignedIn
                ? '已使用 Google 帳號登入 · 每個帳號限留一則願望，可刪除後重新許願（不公開姓名或 Email）。'
                : '公開訪客可直接查看最新 20 面告示牌；登入 Google 帳號後即可掛上自己的願望。'}
            </p>
            <div className="flex shrink-0 items-center gap-2">
              {isSignedIn ? (
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={() => {
                    onClearError();
                    setShowSuccess(false);
                    void onSignOut();
                  }}
                  className="mc-btn-secondary inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap px-3.5 py-1.5 text-xs font-medium disabled:opacity-55"
                >
                  {authBusy ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  ) : (
                    <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>登出</span>
                </button>
              ) : (
                <button
                  type="button"
                  disabled={authBusy || !authReady}
                  onClick={() => {
                    onClearError();
                    void onSignIn();
                  }}
                  className="mc-btn inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap px-4 py-1.5 text-xs font-medium disabled:opacity-55"
                >
                  {authBusy ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  ) : (
                    <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>用 Google 登入</span>
                </button>
              )}
            </div>
          </>
        )}

        {isConnecting && (
          <p className="inline-flex items-center gap-2 text-xs text-cocoa-muted sm:text-sm">
            <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
            <span>正在連線雲端祈願樹，請稍候…</span>
          </p>
        )}

        {isLocalFallback && (
          <>
            <p className="text-xs leading-[1.6] text-cocoa-muted sm:text-sm">
              {syncMode === 'error'
                ? '目前雲端暫時無法讀取，已切換為本機模式（願望僅儲存在這個瀏覽器，未同步到雲端）。'
                : '雲端目前未連線，現在為本機模式（願望僅儲存在自己的瀏覽器，目前只有自己看得到）。'}
            </p>
            <button
              type="button"
              onClick={() => {
                onClearError();
                onRetryCloud();
              }}
              className="mc-btn-secondary inline-flex min-h-[38px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap px-3.5 py-1.5 text-xs font-medium"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>重試雲端連線</span>
            </button>
          </>
        )}
      </div>

      {/* Existing single cloud wish card (one wish per Google account) */}
      {hasExistingCloudWish && myCloudWish && (
        <div className="mc-slot mt-4 flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium text-cocoa-muted">
              你目前的雲端願望（每個帳號限留一則，刪除後即可再許願）
            </p>
            <div className="mt-1.5 flex items-start gap-2.5">
              <span
                aria-hidden="true"
                className="mt-1 inline-block h-3.5 w-4 shrink-0 border"
                style={{
                  backgroundColor: getSignPalette(myCloudWish.signColor).base,
                  borderColor: getSignPalette(myCloudWish.signColor).border,
                }}
              />
              <span className="min-w-0 break-words text-sm leading-[1.65] text-cocoa">
                {myCloudWish.text}
              </span>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {wishes.some((w) => w.id === myCloudWish.id) && (
              <button
                type="button"
                onClick={() => onViewInSky(myCloudWish.id)}
                className="mc-btn-secondary inline-flex min-h-[36px] items-center gap-1 whitespace-nowrap px-3 py-1 text-xs font-medium"
              >
                <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                <span>查看</span>
              </button>
            )}
            <button
              type="button"
              disabled={isDeleting}
              onClick={async () => {
                onClearError();
                await onDeleteWish(myCloudWish.id);
                setShowSuccess(false);
                setLastCreatedId(null);
              }}
              className="mc-btn-secondary inline-flex min-h-[36px] items-center gap-1 whitespace-nowrap px-3 py-1 text-xs font-medium text-[#b82520] disabled:opacity-55 dark:text-[#ff8a80]"
            >
              {isDeleting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>刪除我的願望</span>
            </button>
          </div>
        </div>
      )}

      {/* Composer form */}
      <form onSubmit={(e) => void handleSubmit(e)} className="mt-5">
        <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-xs">
          <label htmlFor="newyear-wish-input" className="font-medium text-cocoa">
            我的新年願望（最多 {MAX_WISH_LENGTH} 字）
          </label>
          <span className="tabular-nums text-cocoa-muted">
            {charCount} / {MAX_WISH_LENGTH}
          </span>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch">
          <input
            id="newyear-wish-input"
            type="text"
            value={input}
            disabled={blockedByAuth || hasExistingCloudWish || isSubmitting || isConnecting}
            onChange={(event) => {
              setInput(clampWishText(event.target.value, MAX_WISH_LENGTH));
              if (showSuccess) setShowSuccess(false);
              if (errorMessage) onClearError();
            }}
            placeholder={
              blockedByAuth
                ? '請先點上方「用 Google 登入」後寫下願望'
                : hasExistingCloudWish
                  ? '你已掛上願望，請先刪除上方願望再寫新的'
                  : '例如：希望今年學會做自己的小網站 ✨'
            }
            aria-describedby="wish-privacy-reminder"
            className="mc-slot min-h-[46px] flex-1 px-4 py-2.5 text-sm text-cocoa placeholder:text-cocoa-muted/70 disabled:cursor-not-allowed disabled:opacity-65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-milk-accent"
          />

          <button
            type="submit"
            disabled={!canSubmit}
            className="mc-btn inline-flex min-h-[46px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap px-6 py-2.5 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-55 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-milk-accent"
          >
            {isSubmitting && (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            )}
            <span>{isSubmitting ? '送出中…' : '掛上祈願樹'}</span>
          </button>
        </div>

        <p
          id="wish-privacy-reminder"
          className="mt-2.5 text-xs leading-[1.6] text-cocoa-muted"
        >
          {isCloud
            ? '提醒：請不要填寫電話、地址、姓名或 Email 等個人資料。留言會公開顯示在首頁祈願樹（最多最新 20 則），僅儲存願望文字與建立時間，並以純文字安全呈現。'
            : '提醒：請不要填寫電話、地址等個人資料。目前為本機模式，願望只存在自己的瀏覽器裡（localStorage），只有自己看得到。'}
        </p>
      </form>

      {/* Error feedback */}
      {errorMessage && (
        <div
          role="alert"
          className="mt-4 border-2 border-[#a84239] bg-[#fae3e1] px-4 py-3 text-sm text-[#8a231b] dark:border-[#7c3737] dark:bg-[#3b1c20] dark:text-[#ffb4ab]"
        >
          {errorMessage}
        </div>
      )}

      {/* Success message + jump to hero wishing tree */}
      {showSuccess && (
        <div
          role="status"
          aria-live="polite"
          className="mc-slot mt-4 flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm text-cocoa"
        >
          <span className="inline-flex items-center gap-2">
            <Check
              className="h-4 w-4 shrink-0 text-milk-accent"
              aria-hidden="true"
            />
            <span>
              {isCloud
                ? '願望已同步到雲端，掛上首頁祈願樹囉！'
                : '願望已寫上麥塊告示牌，掛到首頁祈願樹囉（本機模式）！'}
            </span>
          </span>
          <button
            type="button"
            onClick={() => onViewInSky(lastCreatedId ?? undefined)}
            className="mc-btn inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap px-4 py-1.5 text-xs font-medium"
          >
            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
            <span>回首頁看看</span>
          </button>
        </div>
      )}

      {/* List of visible wishes */}
      {newestFirst.length > 0 && (
        <div className="mc-divider mt-6 border-t pt-5">
          <p className="mb-3 text-xs font-medium text-cocoa-muted">
            {isCloud
              ? `最新公開告示牌（顯示最近 ${MAX_WISH_COUNT} 則，所有訪客即時同步共賞）`
              : `已掛上的告示牌（重新整理後仍會保留，最多 ${MAX_WISH_COUNT} 面，超過會自動替換最舊的）`}
          </p>
          <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {newestFirst.map((wish) => {
              const palette = getSignPalette(wish.signColor);
              const canDeleteItem = isCloud ? Boolean(wish.isMine) : true;
              return (
                <li
                  key={wish.id}
                  className="mc-slot flex items-start justify-between gap-3 px-3.5 py-2.5 text-sm"
                >
                  <div className="flex min-w-0 flex-1 items-start gap-2.5">
                    <span
                      title={palette.label}
                      aria-hidden="true"
                      className="mt-1 inline-block h-3.5 w-4 shrink-0 border"
                      style={{
                        backgroundColor: palette.base,
                        borderColor: palette.border,
                      }}
                    />
                    <div className="min-w-0 flex-1">
                      <span className="break-words leading-[1.6] text-cocoa">
                        {wish.text}
                      </span>
                      {isCloud && wish.isMine && (
                        <span className="ml-2 inline-block text-[11px] font-medium text-milk-accent">
                          我的
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onViewInSky(wish.id)}
                      aria-label="在首頁祈願樹查看這則願望"
                      className="mc-btn-secondary min-h-[30px] px-2 py-0.5 text-xs"
                    >
                      查看
                    </button>
                    {canDeleteItem && (
                      <button
                        type="button"
                        disabled={isDeleting}
                        onClick={async () => {
                          onClearError();
                          await onDeleteWish(wish.id);
                          if (lastCreatedId === wish.id) {
                            setShowSuccess(false);
                            setLastCreatedId(null);
                          }
                        }}
                        aria-label={`刪除願望：${wish.text}`}
                        className="mc-btn-secondary inline-flex min-h-[30px] items-center justify-center px-2 py-0.5 text-[#b82520] disabled:opacity-55 dark:text-[#ff8a80]"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
