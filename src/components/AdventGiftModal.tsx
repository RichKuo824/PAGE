import {useEffect, useRef, useState} from 'react';
import {RotateCcw, Snowflake, Sparkles, X} from 'lucide-react';
import {BELL_WORRIES, type AdventGift} from '../data/adventCalendar';
import {
  playCraftSuccessSound,
  playTangyuanPopSound,
  playTempleBellSound,
} from '../utils/mcAudio';
import {
  CampfireGift,
  HotCocoaGift,
  LuckyBlockGift,
  NewYearChecklistGift,
  NoteBlockGift,
  TreasureChestGift,
  XmasTreeGift,
  YearReviewGift,
} from './AdventExtraGifts';

interface AdventGiftModalProps {
  gift: AdventGift;
  snowEnabled: boolean;
  onToggleSnow: () => void;
  onClose: () => void;
}

const TOTAL_TANGYUAN = 6;
const TOTAL_BELL_STRIKES = 9;

interface TangyuanSpot {
  id: number;
  leftPct: number;
  topPct: number;
  color: string;
  label: string;
}

const TANGYUAN_SPOTS: TangyuanSpot[] = [
  {id: 1, leftPct: 24, topPct: 48, color: '#fff8ec', label: '白湯圓'},
  {id: 2, leftPct: 52, topPct: 40, color: '#f7a8b8', label: '粉湯圓'},
  {id: 3, leftPct: 76, topPct: 54, color: '#fff8ec', label: '白湯圓'},
  {id: 4, leftPct: 36, topPct: 68, color: '#f7a8b8', label: '粉湯圓'},
  {id: 5, leftPct: 63, topPct: 66, color: '#ffe082', label: '金芝麻湯圓'},
  {id: 6, leftPct: 45, topPct: 52, color: '#fff8ec', label: '花生白湯圓'},
];

function TangyuanMiniGame() {
  const [floatingId, setFloatingId] = useState<number>(1);
  const [scoopedIds, setScoopedIds] = useState<number[]>([]);
  const [lastMsg, setLastMsg] = useState<string>('湯圓浮起來囉！快點它撈進碗裡');

  const done = scoopedIds.length >= TOTAL_TANGYUAN;

  // Cycle which remaining tangyuan is floating up on the broth surface
  useEffect(() => {
    if (done) return;
    const remaining = TANGYUAN_SPOTS.filter((t) => !scoopedIds.includes(t.id));
    if (remaining.length === 0) return;

    const timer = window.setInterval(() => {
      setFloatingId((cur) => {
        const idx = remaining.findIndex((t) => t.id === cur);
        return remaining[(idx + 1) % remaining.length].id;
      });
    }, 1550);

    return () => window.clearInterval(timer);
  }, [scoopedIds, done]);

  const handleScoop = (spot: TangyuanSpot) => {
    if (done || scoopedIds.includes(spot.id) || spot.id !== floatingId) return;
    playTangyuanPopSound();
    const nextScooped = [...scoopedIds, spot.id];
    setScoopedIds(nextScooped);
    if (nextScooped.length >= TOTAL_TANGYUAN) {
      playCraftSuccessSound();
      setLastMsg('整碗湯圓撈好囉！祝你冬至圓滿暖暖過新年！');
    } else {
      const remaining = TANGYUAN_SPOTS.filter((t) => !nextScooped.includes(t.id));
      setFloatingId(remaining[0].id);
      setLastMsg(`撈到一顆${spot.label}！還差 ${TOTAL_TANGYUAN - nextScooped.length} 顆`);
    }
  };

  const handleReset = () => {
    setScoopedIds([]);
    setFloatingId(1);
    setLastMsg('再煮一鍋熱騰騰的湯圓！');
  };

  return (
    <div className="flex flex-col items-center text-center">
      <p className="text-sm text-cocoa-muted" aria-live="polite">
        {lastMsg}
      </p>

      {/* Boiling Pot */}
      <div className="relative mt-4 h-[190px] w-full max-w-[340px] border-4 border-[#3c372e] bg-[#4a3525] p-3 shadow-[4px_4px_0_rgba(0,0,0,0.25)]">
        {/* Broth surface */}
        <div className="relative h-full w-full overflow-hidden border-2 border-[#755336] bg-gradient-to-b from-[#e8b878] to-[#c98e4c]">
          {/* Subtle boiling bubbles */}
          <span aria-hidden="true" className="absolute left-[18%] top-[22%] h-3 w-3 rounded-full bg-white/40" />
          <span aria-hidden="true" className="absolute right-[20%] top-[26%] h-2.5 w-2.5 rounded-full bg-white/35" />
          <span aria-hidden="true" className="absolute left-[62%] top-[18%] h-2 w-2 rounded-full bg-white/30" />

          {!done ? (
            TANGYUAN_SPOTS.map((spot) => {
              if (scoopedIds.includes(spot.id)) return null;
              const isUp = spot.id === floatingId;
              return (
                <button
                  key={spot.id}
                  type="button"
                  onClick={() => handleScoop(spot)}
                  disabled={!isUp}
                  aria-label={isUp ? `撈起浮起來的${spot.label}` : `${spot.label}沉在鍋底`}
                  style={{
                    left: `${spot.leftPct}%`,
                    top: `${spot.topPct}%`,
                  }}
                  className={`absolute flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                    isUp
                      ? 'cursor-pointer scale-110 border-[#6e4720] shadow-[0_6px_0_rgba(92,58,24,0.45)]'
                      : 'cursor-default scale-75 border-[#946432] opacity-40'
                  }`}
                >
                  <span
                    className="block h-full w-full rounded-full"
                    style={{backgroundColor: spot.color}}
                  />
                  {isUp && (
                    <span
                      aria-hidden="true"
                      className="absolute left-2.5 top-2 h-2.5 w-3 rounded-full bg-white/75"
                    />
                  )}
                </button>
              );
            })
          ) : (
            <div className="flex h-full items-center justify-center px-4 text-sm font-semibold text-[#3b210a]">
              全部撈進碗裡啦！
            </div>
          )}
        </div>
      </div>

      {/* Bowl showing scooped tangyuan */}
      <div className="mc-slot mt-5 w-full max-w-[340px] p-3">
        <div className="mb-2 flex items-center justify-between text-xs text-cocoa-muted">
          <span>我的湯圓碗</span>
          <span className="tabular-nums font-medium text-cocoa">
            {scoopedIds.length} / {TOTAL_TANGYUAN} 顆
          </span>
        </div>
        <div className="flex min-h-[42px] flex-wrap items-center justify-center gap-2 border-2 border-[#755a40] bg-[#fff5e4] px-3 py-2">
          {scoopedIds.length === 0 ? (
            <span className="text-xs text-[#7d634a]">碗還是空的，快撈浮起來的湯圓！</span>
          ) : (
            scoopedIds.map((id) => {
              const spot = TANGYUAN_SPOTS.find((t) => t.id === id);
              return (
                <span
                  key={id}
                  className="inline-block h-7 w-7 rounded-full border-2 border-[#6e4720] shadow-sm"
                  style={{backgroundColor: spot?.color ?? '#fff8ec'}}
                  aria-hidden="true"
                />
              );
            })
          )}
        </div>
      </div>

      {done && (
        <button
          type="button"
          onClick={handleReset}
          className="mc-btn-secondary mt-4 inline-flex min-h-[42px] items-center gap-1.5 px-5 py-2 text-sm font-medium"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>再煮一鍋</span>
        </button>
      )}
    </div>
  );
}

function BellMiniGame() {
  const [strikes, setStrikes] = useState(0);
  const [swingKey, setSwingKey] = useState(0);

  const done = strikes >= TOTAL_BELL_STRIKES;

  const handleRing = () => {
    if (done) return;
    playTempleBellSound();
    setSwingKey((k) => k + 1);
    const next = strikes + 1;
    setStrikes(next);
    if (next >= TOTAL_BELL_STRIKES) {
      window.setTimeout(() => playCraftSuccessSound(), 320);
    }
  };

  return (
    <div className="flex flex-col items-center text-center">
      <p className="text-sm text-cocoa-muted" aria-live="polite">
        {done
          ? '9 下除夜鐘聲響畢，煩惱全都隨風飄走啦！'
          : `點擊大鐘敲響第 ${strikes + 1} 下，送走一個今年的煩惱`}
      </p>

      {/* SVG Temple Bell */}
      <button
        type="button"
        onClick={handleRing}
        disabled={done}
        aria-label={done ? '已完成 9 下敲鐘' : `敲響除夜之鐘（目前 ${strikes} / 9 下）`}
        className="mt-4 flex h-36 w-36 cursor-pointer items-center justify-center bg-transparent disabled:cursor-default focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-milk-accent"
      >
        <svg
          key={swingKey}
          viewBox="0 0 120 120"
          aria-hidden="true"
          className={`h-32 w-32 ${swingKey > 0 ? 'bell-swing' : ''}`}
        >
          {/* Wooden beam */}
          <rect x="10" y="6" width="100" height="12" fill="#6b4426" stroke="#2e1c0e" strokeWidth="2.5" />
          {/* Hanging hook */}
          <rect x="55" y="18" width="10" height="12" fill="#4f483b" />
          {/* Bronze bell body */}
          <path
            d="M36 36 Q60 22 84 36 L94 92 L26 92 Z"
            fill="#8c6f3e"
            stroke="#2e2310"
            strokeWidth="3"
          />
          <rect x="24" y="88" width="72" height="12" fill="#a8884f" stroke="#2e2310" strokeWidth="2.5" />
          {/* Decorative bronze bands */}
          <line x1="33" y1="54" x2="87" y2="54" stroke="#523f1e" strokeWidth="3" />
          <line x1="29" y1="72" x2="91" y2="72" stroke="#523f1e" strokeWidth="3" />
          {/* Subtle highlight */}
          <path d="M44 40 L39 82" stroke="#d9bc7a" strokeWidth="4" strokeLinecap="round" opacity="0.6" />
          {/* Center emblem */}
          <circle cx="60" cy="63" r="8" fill="#d9bc7a" stroke="#423217" strokeWidth="2" />
        </svg>
      </button>

      {/* Progress dots */}
      <div className="mt-2 flex items-center gap-1.5" aria-label={`已敲 ${strikes} 下，共 9 下`}>
        {Array.from({length: TOTAL_BELL_STRIKES}, (_, i) => (
          <span
            key={i}
            className={`inline-block h-3 w-3 border border-[#3c372e] ${
              i < strikes ? 'bg-[#e5a93c]' : 'bg-milk-soft'
            }`}
          />
        ))}
      </div>

      {/* Latest sent-away worry OR final blessing */}
      {!done ? (
        <div className="mc-slot mt-5 w-full max-w-[360px] p-3.5 text-sm">
          {strikes === 0 ? (
            <p className="text-cocoa-muted">
              準備好了嗎？每敲一下鐘，就放走一件今年不需要帶進 2027 的事。
            </p>
          ) : (
            <p className="text-cocoa">
              <span className="font-semibold text-milk-accent">已送走：</span>
              <span className="line-through opacity-80">{BELL_WORRIES[strikes - 1]}</span>
            </p>
          )}
        </div>
      ) : (
        <div className="mt-5 w-full max-w-[380px] border-2 border-[#c8961c] bg-[#fff4cf] p-4 text-[#2b1e14] shadow-[3px_3px_0_rgba(0,0,0,0.22)]">
          <p className="inline-flex items-center gap-1.5 font-serif text-lg font-bold text-[#8c6006]">
            <Sparkles className="h-5 w-5" aria-hidden="true" />
            <span>2027 新年快樂！</span>
          </p>
          <p className="mt-2 text-sm leading-[1.75]">
            今年的煩惱已經全部交給鐘聲帶走。願新的一年平安健康、好奇心滿滿，每一天都有值得期待的小發現！
          </p>
        </div>
      )}

      <div className="mt-5 flex flex-wrap justify-center gap-3">
        {!done ? (
          <button
            type="button"
            onClick={handleRing}
            className="mc-btn min-h-[44px] px-7 py-2.5 text-sm font-medium"
          >
            敲一下鐘（{strikes} / 9）
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setStrikes(0)}
            className="mc-btn-secondary inline-flex min-h-[44px] items-center gap-1.5 px-5 py-2 text-sm font-medium"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>再敲一輪</span>
          </button>
        )}
      </div>
    </div>
  );
}

export function AdventGiftModal({
  gift,
  snowEnabled,
  onToggleSnow,
  onClose,
}: AdventGiftModalProps) {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    closeBtnRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="advent-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/65 p-3 sm:p-6"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="mc-panel relative my-auto max-h-[92vh] w-full max-w-[540px] overflow-x-hidden overflow-y-auto p-5 sm:p-7">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-milk-border pb-4">
          <div>
            <p className="text-xs font-medium text-milk-accent">
              {gift.fullDateLabel}的跨年禮物
            </p>
            <h4
              id="advent-modal-title"
              className="mt-1 font-serif text-xl font-semibold text-cocoa sm:text-2xl"
            >
              {gift.title}
            </h4>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="關閉禮物視窗"
            className="mc-btn-secondary inline-flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-milk-accent"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-4 text-sm leading-[1.75] text-cocoa-muted">
          {gift.subtitle}
        </p>

        <div className="mt-6">
          {gift.kind === 'snowfall' && (
            <div className="flex flex-col items-center text-center">
              <div className="mc-slot flex h-28 w-full max-w-[320px] items-center justify-center gap-3">
                <Snowflake
                  className={`h-10 w-10 ${
                    snowEnabled ? 'text-[#5fa0db]' : 'text-cocoa-muted'
                  }`}
                  aria-hidden="true"
                />
                <span className="font-serif text-lg font-medium text-cocoa">
                  {snowEnabled ? '夜空正在飄雪中' : '飄雪目前已關閉'}
                </span>
              </div>

              <button
                type="button"
                onClick={onToggleSnow}
                className="mc-btn mt-5 min-h-[46px] px-7 py-2.5 text-sm font-medium"
              >
                {snowEnabled ? '關閉飄雪' : '開啟首頁飄雪'}
              </button>
            </div>
          )}

          {gift.kind === 'tangyuan' && <TangyuanMiniGame />}

          {gift.kind === 'hot-cocoa' && <HotCocoaGift />}

          {gift.kind === 'xmas-tree' && <XmasTreeGift />}

          {gift.kind === 'treasure-chest' && <TreasureChestGift />}

          {gift.kind === 'note-block' && <NoteBlockGift />}

          {gift.kind === 'campfire' && <CampfireGift />}

          {gift.kind === 'year-review' && <YearReviewGift />}

          {gift.kind === 'lucky-block' && <LuckyBlockGift />}

          {gift.kind === 'newyear-checklist' && <NewYearChecklistGift />}

          {gift.kind === 'bell' && <BellMiniGame />}
        </div>
      </div>
    </div>
  );
}
