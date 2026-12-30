import {useState} from 'react';
import {ArrowUp, Check, Sparkles, Trash2} from 'lucide-react';
import {clampTextByGraphemes, countGraphemes} from '../data/postcardData';
import {
  MAX_WISH_COUNT,
  MAX_WISH_LENGTH,
  getSignPalette,
  type WishStar,
} from '../data/wishStars';

interface WishStarComposerProps {
  wishes: WishStar[];
  onAddWish: (text: string) => WishStar | null;
  onDeleteWish: (id: string) => void;
  onViewInSky: (wishId?: string) => void;
}

export function WishStarComposer({
  wishes,
  onAddWish,
  onDeleteWish,
  onViewInSky,
}: WishStarComposerProps) {
  const [input, setInput] = useState('');
  const [lastCreatedId, setLastCreatedId] = useState<string | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);

  const trimmed = input.trim();
  const charCount = countGraphemes(input);
  const canSubmit = trimmed.length > 0;

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSubmit) return;

    const created = onAddWish(trimmed);
    if (!created) return;

    setInput('');
    setLastCreatedId(created.id);
    setShowSuccess(true);
  };

  const newestFirst = [...wishes].reverse();

  return (
    <div className="mc-panel mt-8 p-6 sm:p-8 lg:col-span-12">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
        <div>
          <h3 className="inline-flex items-center gap-2 font-serif text-xl font-semibold text-cocoa">
            <Sparkles className="h-5 w-5 text-milk-accent" aria-hidden="true" />
            <span>新年祈願樹</span>
          </h3>
          <p className="mt-1.5 text-sm leading-[1.7] text-cocoa-muted">
            寫下一個 2027 的新年願望，送出後會變成隨機顏色的麥塊告示牌，隨機掛上首頁祈願樹！
          </p>
        </div>
        <span className="text-xs tabular-nums text-cocoa-muted">
          已掛上 {wishes.length} / {MAX_WISH_COUNT} 面 · 目前只有自己看得到
        </span>
      </div>

      <form onSubmit={handleSubmit} className="mt-5">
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
            onChange={(event) => {
              setInput(
                clampTextByGraphemes(event.target.value, MAX_WISH_LENGTH),
              );
              if (showSuccess) setShowSuccess(false);
            }}
            placeholder="例如：希望今年學會做自己的小網站 ✨"
            aria-describedby="wish-privacy-reminder"
            className="mc-slot min-h-[46px] flex-1 px-4 py-2.5 text-sm text-cocoa placeholder:text-cocoa-muted/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-milk-accent"
          />

          <button
            type="submit"
            disabled={!canSubmit}
            className="mc-btn inline-flex min-h-[46px] shrink-0 items-center justify-center whitespace-nowrap px-6 py-2.5 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-55 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-milk-accent"
          >
            掛上祈願樹
          </button>
        </div>

        <p
          id="wish-privacy-reminder"
          className="mt-2.5 text-xs leading-[1.6] text-cocoa-muted"
        >
          提醒：請不要填寫電話、地址等個人資料。這一階段的願望只存在自己的瀏覽器裡（localStorage），目前只有自己看得到。
        </p>
      </form>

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
            <span>願望已寫上麥塊告示牌，掛到首頁祈願樹囉！</span>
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

      {/* Manage saved wishes */}
      {newestFirst.length > 0 && (
        <div className="mc-divider mt-6 border-t pt-5">
          <p className="mb-3 text-xs font-medium text-cocoa-muted">
            已掛上的告示牌（重新整理後仍會保留，最多 {MAX_WISH_COUNT} 面，超過會自動替換最舊的）
          </p>
          <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {newestFirst.map((wish) => {
              const palette = getSignPalette(wish.signColor);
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
                    <span className="min-w-0 flex-1 break-words leading-[1.6] text-cocoa">
                      {wish.text}
                    </span>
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
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteWish(wish.id);
                        if (lastCreatedId === wish.id) {
                          setShowSuccess(false);
                          setLastCreatedId(null);
                        }
                      }}
                      aria-label={`刪除願望：${wish.text}`}
                      className="mc-btn-secondary inline-flex min-h-[30px] items-center justify-center px-2 py-0.5 text-[#b82520] dark:text-[#ff8a80]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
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
