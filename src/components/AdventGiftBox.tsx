import {Check, Lock} from 'lucide-react';
import type {AdventGift, GiftUnlockStatus} from '../data/adventCalendar';

interface AdventGiftBoxProps {
  gift: AdventGift;
  status: GiftUnlockStatus;
  opened: boolean;
  shaking: boolean;
  popping: boolean;
  onClick: () => void;
}

const CONFETTI_PIECES = [
  {x: '-36px', y: '-54px', color: '#ffd94a'},
  {x: '32px', y: '-58px', color: '#ff6e7f'},
  {x: '-12px', y: '-68px', color: '#7ef0a2'},
  {x: '14px', y: '-64px', color: '#7dd3fc'},
  {x: '-44px', y: '-34px', color: '#d8a4ff'},
  {x: '46px', y: '-32px', color: '#ffd94a'},
  {x: '0px', y: '-50px', color: '#fff3c4'},
  {x: '-24px', y: '-42px', color: '#ff9b71'},
];

export function AdventGiftBox({
  gift,
  status,
  opened,
  shaking,
  popping,
  onClick,
}: AdventGiftBoxProps) {
  const isLocked = status === 'locked';
  const isToday = status === 'today';

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`${gift.fullDateLabel} 禮盒，${
        isLocked
          ? '尚未開放'
          : opened
            ? `已拆開，${gift.title}`
            : isToday
              ? '今天可以拆開'
              : '可補拆'
      }`}
      className={`group relative flex min-h-[146px] w-full flex-col items-center justify-between border-2 p-3 text-center transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-milk-accent ${
        isToday
          ? 'gift-today-pulse border-[#e5a93c] bg-[#fff4d4] dark:border-[#ffd97d] dark:bg-[#2c2a3a]'
          : opened
            ? 'border-milk-border bg-milk-soft/80'
            : isLocked
              ? 'border-milk-border/70 bg-milk-surface/75 opacity-85'
              : 'border-milk-border bg-milk-surface hover:-translate-y-0.5 hover:border-milk-accent'
      } ${shaking ? 'gift-shake' : ''}`}
    >
      {/* Top status badge row */}
      <div className="flex w-full items-center justify-between gap-1 text-[11px] font-semibold">
        <span className="tabular-nums text-cocoa">{gift.dateLabel}</span>
        {isToday && (
          <span className="border border-[#9e6e0a] bg-[#e5a93c] px-1.5 py-0.5 leading-none text-[#1f1606]">
            今天
          </span>
        )}
        {!isToday && opened && (
          <span className="inline-flex items-center gap-0.5 border border-[#2f6e24] bg-[#4e9a35] px-1.5 py-0.5 leading-none text-[#fffef5]">
            <Check className="h-3 w-3" aria-hidden="true" />
            <span>已拆</span>
          </span>
        )}
        {!isToday && !opened && isLocked && (
          <span className="inline-flex items-center gap-0.5 text-cocoa-muted">
            <Lock className="h-3 w-3" aria-hidden="true" />
          </span>
        )}
        {!isToday && !opened && !isLocked && (
          <span className="border border-milk-border bg-milk-soft px-1.5 py-0.5 leading-none text-cocoa-muted">
            補拆
          </span>
        )}
      </div>

      {/* 3D Voxel Gift Box SVG + Popping Lid & Confetti */}
      <div className="relative my-2 flex h-[68px] w-[76px] items-end justify-center">
        {popping && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20">
            {CONFETTI_PIECES.map((c, idx) => (
              <span
                key={idx}
                className="gift-confetti-piece absolute left-1/2 top-4 block h-2.5 w-2.5 -translate-x-1/2"
                style={
                  {
                    backgroundColor: c.color,
                    '--gcx': c.x,
                    '--gcy': c.y,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>
        )}

        <svg
          viewBox="0 0 80 72"
          aria-hidden="true"
          className="h-full w-full overflow-visible"
        >
          {/* Subtle floor drop shadow */}
          <ellipse cx="40" cy="67" rx="28" ry="4" fill="rgba(0,0,0,0.18)" />

          {/* Main 3D Box Body (Front + Side depth) */}
          <g opacity={isLocked ? 0.62 : 1}>
            {/* Front face */}
            <rect
              x="12"
              y="30"
              width="44"
              height="35"
              fill={gift.boxColor}
              stroke="#26201a"
              strokeWidth="2.5"
            />
            {/* Right 3D side face */}
            <polygon
              points="56,30 68,24 68,58 56,65"
              fill={gift.boxColor}
              stroke="#26201a"
              strokeWidth="2.5"
            />
            <polygon
              points="56,30 68,24 68,58 56,65"
              fill="rgba(0,0,0,0.2)"
            />
            {/* Vertical ribbon on front */}
            <rect x="29" y="30" width="10" height="35" fill={gift.ribbonColor} />
            {/* Ribbon on 3D side */}
            <polygon
              points="60,28 65,25.5 65,59.5 60,62.5"
              fill={gift.ribbonColor}
              opacity="0.88"
            />
          </g>

          {/* 3D Box Lid (flies off when popping, slightly tilted open when opened) */}
          <g
            className={popping ? 'gift-lid-pop' : ''}
            opacity={isLocked ? 0.72 : 1}
            style={
              opened && !popping
                ? {transform: 'translate(-8px, -11px) rotate(-14deg)', transformOrigin: '14px 28px'}
                : undefined
            }
          >
            {/* Top diamond perspective face */}
            <polygon
              points="9,21 23,13 71,13 59,21"
              fill={gift.lidColor}
              stroke="#26201a"
              strokeWidth="2.5"
            />
            {/* Lid front rim */}
            <rect
              x="9"
              y="21"
              width="50"
              height="10"
              fill={gift.lidColor}
              stroke="#26201a"
              strokeWidth="2.5"
            />
            {/* Lid right rim */}
            <polygon
              points="59,21 71,13 71,23 59,31"
              fill={gift.lidColor}
              stroke="#26201a"
              strokeWidth="2.5"
            />
            <polygon
              points="59,21 71,13 71,23 59,31"
              fill="rgba(0,0,0,0.18)"
            />
            {/* Ribbon across lid */}
            <rect x="28" y="21" width="12" height="10" fill={gift.ribbonColor} />
            <polygon
              points="31,13 43,13 39,21 28,21"
              fill={gift.ribbonColor}
            />
            {/* Pixel bow on top */}
            <rect
              x="25"
              y="7"
              width="12"
              height="8"
              fill={gift.ribbonColor}
              stroke="#26201a"
              strokeWidth="2"
            />
            <rect
              x="39"
              y="7"
              width="12"
              height="8"
              fill={gift.ribbonColor}
              stroke="#26201a"
              strokeWidth="2"
            />
            <rect
              x="34"
              y="10"
              width="8"
              height="6"
              fill={gift.ribbonColor}
              stroke="#26201a"
              strokeWidth="1.8"
            />
          </g>

          {/* Locked padlock overlay */}
          {isLocked && (
            <g transform="translate(27, 36)">
              <path
                d="M6 10 V6 A6 6 0 0 1 18 6 V10"
                fill="none"
                stroke="#26201a"
                strokeWidth="3"
              />
              <rect
                x="2"
                y="9"
                width="20"
                height="16"
                fill="#c4c0b0"
                stroke="#26201a"
                strokeWidth="2.2"
              />
              <rect x="10.5" y="14" width="3" height="6" fill="#26201a" />
            </g>
          )}
        </svg>
      </div>

      {/* Gift label */}
      <span className="line-clamp-1 text-xs font-medium text-cocoa">
        {isLocked ? '未解鎖' : opened ? gift.title : '點我拆開'}
      </span>
    </button>
  );
}
