import {useEffect, useRef, useState} from 'react';
import {Trash2} from 'lucide-react';
import {getSignPalette, type WishStar} from '../data/wishStars';

export type WishSyncMode = 'connecting' | 'cloud' | 'local' | 'error';

interface HeroWishSkyProps {
  wishes: WishStar[];
  syncMode: WishSyncMode;
  launchingWishId: string | null;
  focusedWishId: string | null;
  onDeleteWish: (id: string) => void;
  onClearFocusedWish: () => void;
}

function formatWishDate(ts: number): string {
  try {
    const d = new Date(ts);
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const hh = String(d.getHours()).padStart(2, '0');
    const min = String(d.getMinutes()).padStart(2, '0');
    return `${mm}/${dd} ${hh}:${min}`;
  } catch {
    return '';
  }
}

export function HeroWishSky({
  wishes,
  syncMode,
  launchingWishId,
  focusedWishId,
  onDeleteWish,
  onClearFocusedWish,
}: HeroWishSkyProps) {
  const [activeWishId, setActiveWishId] = useState<string | null>(null);
  const [pinnedWishId, setPinnedWishId] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const signBtnRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  // Sync external focus request (e.g. clicking "回首頁看看" or "查看")
  useEffect(() => {
    if (!focusedWishId) return;
    const exists = wishes.some((w) => w.id === focusedWishId);
    if (!exists) return;
    setPinnedWishId(focusedWishId);
    setActiveWishId(focusedWishId);
    window.setTimeout(() => {
      signBtnRefs.current[focusedWishId]?.focus({preventScroll: true});
    }, 80);
  }, [focusedWishId, wishes]);

  // Close popover on Esc or click outside
  useEffect(() => {
    if (!activeWishId && !pinnedWishId) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setActiveWishId(null);
        setPinnedWishId(null);
        onClearFocusedWish();
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setActiveWishId(null);
        setPinnedWishId(null);
        onClearFocusedWish();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('pointerdown', handlePointerDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [activeWishId, pinnedWishId, onClearFocusedWish]);

  const shownWishId = pinnedWishId ?? activeWishId;
  const shownWish = wishes.find((w) => w.id === shownWishId) ?? null;
  const shownPalette = shownWish ? getSignPalette(shownWish.signColor) : null;

  const getPopoverAlignClass = (xPct: number) => {
    if (xPct < 24) return 'left-0 translate-x-0';
    if (xPct > 76) return 'right-0 translate-x-0';
    return 'left-1/2 -translate-x-1/2';
  };

  return (
    <div
      ref={containerRef}
      aria-label="首頁祈願樹"
      className="relative mb-8 border-2 border-[#4a3928] bg-gradient-to-b from-[#cfe8fa] via-[#e7f3fb] to-[#d9eacb] px-3 py-3 shadow-[4px_4px_0_rgba(0,0,0,0.2)] dark:border-[#1f243b] dark:from-[#162040] dark:via-[#222f57] dark:to-[#1d3033] sm:mb-10 sm:px-5 sm:py-3.5"
    >
      {/* Top quiet label row */}
      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#2d3b2c] dark:text-[#d6dcf5]">
        <span className="font-serif font-medium tracking-wide">
          麥塊祈願樹 · {wishes.length} 面告示牌
        </span>
        <span className="text-[11px] text-[#4d5e48] dark:text-[#b2bee3]">
          {syncMode === 'cloud' && '雲端同步中 · 公開共賞（最新 20 則）'}
          {syncMode === 'connecting' && '雲端連線中…'}
          {syncMode === 'local' && '本機模式 · 雲端未連線（目前只有自己看得到）'}
          {syncMode === 'error' && '雲端暫時無法讀取 · 目前顯示本機資料'}
        </span>
      </div>

      {/* Dedicated Minecraft Wishing Tree Stage — never overlaps headline, buttons, or countdown */}
      <div className="relative h-[185px] w-full sm:h-[225px]">
        {/* Pure SVG Minecraft Wishing Tree (voxel trunk, wide emerald+cherry canopy, lanterns, grassy mound) */}
        <svg
          viewBox="0 0 1000 260"
          preserveAspectRatio="xMidYMax slice"
          aria-hidden="true"
          className="pointer-events-none h-full w-full"
        >
          {/* Voxel grassy meadow floor */}
          <rect x="0" y="226" width="1000" height="34" fill="#6f4f36" />
          <rect x="0" y="214" width="1000" height="14" fill="#5da642" />
          <rect x="0" y="214" width="1000" height="5" fill="#7ec95d" />
          {/* Little voxel flowers on the meadow */}
          <rect x="130" y="206" width="10" height="8" fill="#ffe066" />
          <rect x="260" y="206" width="10" height="8" fill="#ff8fab" />
          <rect x="740" y="206" width="10" height="8" fill="#ff8fab" />
          <rect x="860" y="206" width="10" height="8" fill="#a8e6ff" />

          {/* Blocky clouds */}
          <g className="fill-white/75 dark:fill-[#394670]/50">
            <rect x="48" y="22" width="90" height="16" />
            <rect x="72" y="12" width="46" height="12" />
            <rect x="840" y="28" width="110" height="16" />
            <rect x="874" y="16" width="54" height="12" />
          </g>

          {/* Sturdy center voxel trunk & sprawling oak branches */}
          <rect x="466" y="122" width="68" height="106" fill="#5e4028" />
          <rect x="476" y="122" width="14" height="106" fill="#735034" />
          <rect x="510" y="122" width="14" height="106" fill="#4a311e" />
          {/* Trunk roots */}
          <rect x="444" y="202" width="24" height="24" fill="#523722" />
          <rect x="532" y="202" width="24" height="24" fill="#523722" />
          {/* Outreaching wooden branch beams so hanging signs clearly attach */}
          <rect x="160" y="100" width="320" height="20" fill="#523722" />
          <rect x="520" y="100" width="320" height="20" fill="#523722" />
          <rect x="270" y="70" width="460" height="20" fill="#5e4028" />

          {/* Layered Minecraft voxel foliage canopy (vibrant leaf greens + subtle blossom accents) */}
          <g>
            {/* Outer dark leaf shadow layer */}
            <rect x="44" y="72" width="912" height="58" fill="#2f6e31" />
            <rect x="92" y="38" width="816" height="50" fill="#377d39" />
            <rect x="190" y="14" width="620" height="36" fill="#3e8c40" />
            <rect x="330" y="2" width="340" height="24" fill="#469948" />

            {/* Lighter top-lit voxel leaf clusters */}
            <rect x="74" y="76" width="86" height="24" fill="#4ca34b" />
            <rect x="210" y="42" width="110" height="26" fill="#56b355" />
            <rect x="378" y="18" width="98" height="22" fill="#63bf60" />
            <rect x="540" y="22" width="120" height="24" fill="#56b355" />
            <rect x="720" y="46" width="116" height="24" fill="#4ca34b" />
            <rect x="850" y="76" width="82" height="22" fill="#56b355" />

            {/* Soft pink blossom voxel clusters sprinkled on wishing tree */}
            <rect x="148" y="64" width="28" height="18" fill="#f7b2cb" />
            <rect x="288" y="30" width="24" height="18" fill="#ffc4da" />
            <rect x="478" y="10" width="32" height="16" fill="#f7b2cb" />
            <rect x="652" y="28" width="28" height="18" fill="#ffc4da" />
            <rect x="794" y="66" width="30" height="18" fill="#f7b2cb" />
            <rect x="366" y="88" width="26" height="16" fill="#ffc4da" />
            <rect x="606" y="92" width="24" height="16" fill="#f7b2cb" />

            {/* Hanging lower leaf tufts at canopy edges */}
            <rect x="44" y="128" width="44" height="18" fill="#2f6e31" />
            <rect x="912" y="128" width="44" height="18" fill="#2f6e31" />
            <rect x="176" y="128" width="36" height="14" fill="#377d39" />
            <rect x="786" y="128" width="36" height="14" fill="#377d39" />
          </g>

          {/* Decorative warm Minecraft lanterns hanging from branches */}
          <g>
            {/* Left lantern */}
            <line x1="126" y1="126" x2="126" y2="152" stroke="#2c2c2c" strokeWidth="3" />
            <rect x="116" y="150" width="20" height="24" fill="#3a3d45" />
            <rect x="120" y="154" width="12" height="16" fill="#ffcf54" />
            <rect x="122" y="156" width="8" height="10" fill="#fff5bf" />
            {/* Right lantern */}
            <line x1="874" y1="126" x2="874" y2="152" stroke="#2c2c2c" strokeWidth="3" />
            <rect x="864" y="150" width="20" height="24" fill="#3a3d45" />
            <rect x="868" y="154" width="12" height="16" fill="#ffcf54" />
            <rect x="870" y="156" width="8" height="10" fill="#fff5bf" />
          </g>
        </svg>

        {/* Empty / connecting state hint resting cleanly on the grass line */}
        {wishes.length === 0 && (
          <div className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center px-3">
            <span className="border border-[#4a3928] bg-[#fffaf0]/92 px-3 py-1 text-center text-xs text-[#3b2c1d] dark:border-[#1a1f36] dark:bg-[#1a2142]/92 dark:text-[#e6eaf7]">
              {syncMode === 'connecting'
                ? '正在讀取祈願樹上的告示牌…'
                : '滑到下方「關於我」寫下新年願望，祈願樹就會掛上彩色麥塊告示牌！'}
            </span>
          </div>
        )}

        {/* Hanging Minecraft Wooden Signs */}
        {wishes.map((wish) => {
          const palette = getSignPalette(wish.signColor);
          const isLaunching = launchingWishId === wish.id;
          const isSelected = shownWishId === wish.id;

          return (
            <button
              key={wish.id}
              ref={(el) => {
                signBtnRefs.current[wish.id] = el;
              }}
              type="button"
              aria-label={`${palette.label}：${wish.text}`}
              aria-expanded={isSelected}
              onMouseEnter={() => {
                if (!pinnedWishId) setActiveWishId(wish.id);
              }}
              onMouseLeave={() => {
                if (!pinnedWishId) {
                  setActiveWishId((cur) => (cur === wish.id ? null : cur));
                }
              }}
              onFocus={() => setActiveWishId(wish.id)}
              onBlur={() => {
                if (!pinnedWishId) {
                  setActiveWishId((cur) => (cur === wish.id ? null : cur));
                }
              }}
              onClick={(event) => {
                // 點告示牌不會冒泡，也不會觸發任何煙火效果
                event.stopPropagation();
                if (pinnedWishId === wish.id) {
                  setPinnedWishId(null);
                  setActiveWishId(null);
                  onClearFocusedWish();
                } else {
                  setPinnedWishId(wish.id);
                  setActiveWishId(wish.id);
                }
              }}
              style={{
                left: `${wish.xPct}%`,
                top: `${wish.yPct}%`,
              }}
              className={`absolute flex h-12 w-14 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center bg-transparent transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffd54f] ${
                isLaunching
                  ? 'wish-sign-drop z-20'
                  : 'z-10 hover:scale-115 focus-visible:scale-115'
              } ${isSelected ? 'z-20 scale-115' : ''}`}
            >
              <span
                className={isLaunching ? '' : 'wish-sign-sway block'}
                style={{
                  transform: `rotate(${wish.tiltDeg}deg)`,
                }}
              >
                {/* Classic Minecraft Hanging Sign SVG */}
                <svg
                  viewBox="0 0 44 40"
                  aria-hidden="true"
                  className="h-10 w-11 drop-shadow-[2px_2px_0_rgba(0,0,0,0.35)]"
                >
                  {/* Two iron chains attaching sign to tree branch */}
                  <rect x="9" y="0" width="3" height="12" fill="#3b3e45" />
                  <rect x="32" y="0" width="3" height="12" fill="#3b3e45" />
                  <rect x="9" y="3" width="3" height="2" fill="#6f7480" />
                  <rect x="32" y="3" width="3" height="2" fill="#6f7480" />
                  {/* Iron bracket cap */}
                  <rect x="5" y="10" width="34" height="3" fill="#464a52" />
                  {/* Wooden hanging sign board */}
                  <rect
                    x="3"
                    y="12"
                    width="38"
                    height="25"
                    fill={palette.base}
                    stroke={palette.border}
                    strokeWidth="2.5"
                  />
                  {/* Beveled top highlight & bottom shadow */}
                  <rect x="4.5" y="13.5" width="35" height="3.5" fill={palette.top} />
                  <rect x="4.5" y="32" width="35" height="3.5" fill={palette.bottom} />
                  {/* Subtle plank seam */}
                  <line
                    x1="4.5"
                    y1="24.5"
                    x2="39.5"
                    y2="24.5"
                    stroke={palette.bottom}
                    strokeWidth="1.2"
                  />
                  {/* Tiny carved writing pixel marks */}
                  <rect x="9" y="19" width="16" height="2" fill={palette.line} opacity="0.72" />
                  <rect x="27" y="19" width="7" height="2" fill={palette.line} opacity="0.6" />
                  <rect x="11" y="27" width="21" height="2" fill={palette.line} opacity="0.72" />
                  {/* Highlight outline when selected */}
                  {isSelected && (
                    <rect
                      x="1.5"
                      y="10.5"
                      width="41"
                      height="28"
                      fill="none"
                      stroke="#fff3a1"
                      strokeWidth="2"
                    />
                  )}
                </svg>
              </span>
            </button>
          );
        })}

        {/* Safe wish popover bubble (plain React text, never HTML injection) */}
        {shownWish && shownPalette && (
          <div
            role="tooltip"
            onClick={(e) => e.stopPropagation()}
            style={{
              left:
                shownWish.xPct < 24 || shownWish.xPct > 76
                  ? undefined
                  : `${shownWish.xPct}%`,
              borderColor: shownPalette.border,
            }}
            className={`absolute top-full z-30 mt-2 w-[min(280px,calc(100vw-3rem))] border-2 bg-[#fff9eb] p-3 text-left text-[#2b1e14] shadow-[4px_4px_0_rgba(0,0,0,0.3)] dark:bg-[#1e243d] dark:text-[#f5f2e6] ${getPopoverAlignClass(
              shownWish.xPct,
            )}`}
          >
            <div className="mb-1.5 flex items-center justify-between gap-2 text-[11px] font-medium text-[#69523b] dark:text-[#c7cee8]">
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="inline-block h-3 w-3 border"
                  style={{
                    backgroundColor: shownPalette.base,
                    borderColor: shownPalette.border,
                  }}
                  aria-hidden="true"
                />
                <span>{shownPalette.label}</span>
              </span>
              {syncMode === 'cloud' && shownWish.isMine && (
                <span className="font-semibold text-[#2d6a2d] dark:text-[#98e082]">
                  我的願望
                </span>
              )}
            </div>
            <p className="break-words text-sm leading-[1.65]">{shownWish.text}</p>
            <div className="mt-2 flex items-center justify-between gap-2 border-t border-[#d4c4a8] pt-2 text-[11px] text-[#6e5a44] dark:border-[#3b4675] dark:text-[#c4cce8]">
              <span className="tabular-nums">{formatWishDate(shownWish.createdAt)}</span>
              {(syncMode !== 'cloud' || shownWish.isMine) && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteWish(shownWish.id);
                    setActiveWishId(null);
                    setPinnedWishId(null);
                    onClearFocusedWish();
                  }}
                  className="inline-flex items-center gap-1 border border-[#a84239] bg-[#fae3e1] px-2 py-0.5 text-[11px] font-medium text-[#8a231b] hover:bg-[#f5cfcc] dark:border-[#7c3737] dark:bg-[#3b1c20] dark:text-[#ffb4ab] dark:hover:bg-[#52242a]"
                >
                  <Trash2 className="h-3 w-3" aria-hidden="true" />
                  <span>刪除</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
