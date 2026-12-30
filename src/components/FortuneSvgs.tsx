interface FortuneDispenserSvgProps {
  firing: boolean;
  charging: boolean;
}

export function FortuneDispenserSvg({
  firing,
  charging,
}: FortuneDispenserSvgProps) {
  return (
    <div className="relative flex h-44 w-56 select-none items-center justify-center sm:h-48 sm:w-64">
      <svg
        viewBox="0 0 240 160"
        role="img"
        aria-label="麥塊風格發射器，按下按鈕後會從洞口發射出一支新年籤"
        className="h-full w-full overflow-visible"
      >
        {/* Dispenser body (classic cobblestone block face) */}
        <g
          className={
            firing
              ? 'mc-dispenser-recoil'
              : charging
                ? 'mc-dispenser-charge'
                : ''
          }
        >
          {/* Side 3D block depth */}
          <rect x="24" y="34" width="16" height="96" fill="#595959" stroke="#262626" strokeWidth="3" />
          <rect x="26" y="36" width="12" height="14" fill="#6b6b6b" />
          <rect x="26" y="68" width="12" height="18" fill="#4f4f4f" />
          <rect x="26" y="102" width="12" height="24" fill="#666666" />

          {/* Main front cobblestone face */}
          <rect x="40" y="34" width="96" height="96" fill="#828282" stroke="#262626" strokeWidth="3" />
          {/* Top / bottom / cobblestone bevel speckles */}
          <rect x="43" y="37" width="90" height="8" fill="#9c9c9c" />
          <rect x="43" y="119" width="90" height="8" fill="#636363" />
          <rect x="46" y="48" width="18" height="14" fill="#919191" />
          <rect x="108" y="48" width="20" height="12" fill="#707070" />
          <rect x="46" y="96" width="22" height="16" fill="#757575" />
          <rect x="104" y="94" width="24" height="18" fill="#949494" />
          <rect x="68" y="44" width="20" height="10" fill="#737373" />
          <rect x="74" y="104" width="22" height="10" fill="#696969" />

          {/* Redstone trim corner accents */}
          <rect x="43" y="37" width="8" height="8" fill="#5e5e5e" />
          <rect x="125" y="37" width="8" height="8" fill="#5e5e5e" />
          <rect x="43" y="119" width="8" height="8" fill="#5e5e5e" />
          <rect x="125" y="119" width="8" height="8" fill="#5e5e5e" />

          {/* Classic dark dispenser nozzle/mouth */}
          <rect x="66" y="60" width="44" height="44" fill="#5c5c5c" stroke="#2e2e2e" strokeWidth="2.5" />
          <rect x="72" y="66" width="32" height="32" fill="#1f1f1f" />
          <rect x="78" y="72" width="20" height="20" fill="#0d0d0d" />
          {/* Inner glowing charge glint */}
          {charging && (
            <rect
              x="82"
              y="76"
              width="12"
              height="12"
              fill="#f59e0b"
              opacity="0.85"
            />
          )}
        </g>

        {/* Smoke puffs popping out of the dispenser mouth */}
        {firing && (
          <g aria-hidden="true">
            <rect
              x="126"
              y="64"
              width="14"
              height="14"
              fill="#eceae4"
              className="mc-smoke-puff"
              style={{'--sx': '28px', '--sy': '-22px'} as React.CSSProperties}
            />
            <rect
              x="126"
              y="84"
              width="12"
              height="12"
              fill="#d9d6cf"
              className="mc-smoke-puff"
              style={{'--sx': '36px', '--sy': '20px'} as React.CSSProperties}
            />
            <rect
              x="130"
              y="74"
              width="10"
              height="10"
              fill="#ffe57f"
              className="mc-smoke-puff"
              style={{'--sx': '54px', '--sy': '-8px'} as React.CSSProperties}
            />
          </g>
        )}

        {/* Launched fortune stick flying straight out of the nozzle */}
        {firing && (
          <g className="mc-launched-stick" aria-hidden="true">
            <rect
              x="82"
              y="74"
              width="76"
              height="16"
              fill="#fff3c4"
              stroke="#4a2c10"
              strokeWidth="2.5"
            />
            <rect x="142" y="74" width="16" height="16" fill="#d93829" />
            <rect x="136" y="79" width="3" height="6" fill="#b88446" />
            <rect x="92" y="79" width="34" height="2" fill="#d9b27c" />
          </g>
        )}
      </svg>
    </div>
  );
}

interface JiaobeiCupSvgProps {
  face: 'flat' | 'round';
  side: 'left' | 'right';
}

export function JiaobeiCupSvg({face, side}: JiaobeiCupSvgProps) {
  const isFlat = face === 'flat';
  const rotation = side === 'left' ? -14 : 14;

  return (
    <div className="flex flex-col items-center gap-1.5">
      <svg
        viewBox="0 0 110 72"
        role="img"
        aria-label={isFlat ? '筊杯平面' : '筊杯凸面'}
        className="h-16 w-24 sm:h-[70px] sm:w-[106px]"
        style={{transform: `rotate(${rotation}deg)`}}
      >
        <path
          d="M12 46 Q55 6 98 46 Q86 64 55 58 Q24 64 12 46 Z"
          fill={isFlat ? '#e8c499' : '#b83024'}
          stroke="#3b1b14"
          strokeWidth="3"
        />

        {isFlat ? (
          <>
            <path
              d="M20 45 Q55 18 90 45 Q78 55 55 51 Q32 55 20 45 Z"
              fill="#f5dfc0"
              stroke="#c49464"
              strokeWidth="1.5"
            />
            <line
              x1="34"
              y1="40"
              x2="76"
              y2="40"
              stroke="#d4a97d"
              strokeWidth="1.5"
            />
            <line
              x1="44"
              y1="46"
              x2="66"
              y2="46"
              stroke="#d4a97d"
              strokeWidth="1.5"
            />
          </>
        ) : (
          <>
            <path
              d="M24 38 Q55 14 86 38 Q55 28 24 38 Z"
              fill="#de5343"
              opacity="0.75"
            />
            <path
              d="M32 30 Q52 19 72 28"
              fill="none"
              stroke="#ffb2a6"
              strokeWidth="3"
              strokeLinecap="round"
              opacity="0.7"
            />
          </>
        )}
      </svg>
      <span className="mc-slot px-2 py-0.5 text-xs font-medium text-cocoa">
        {isFlat ? '平面' : '凸面'}
      </span>
    </div>
  );
}
