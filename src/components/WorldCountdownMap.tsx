import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {Pause, Play, RotateCcw} from 'lucide-react';
import {
  CITIES_BY_ORDER,
  DEFAULT_CITY_ID,
  PREVIEW_END_MS,
  PREVIEW_START_MS,
  TARGET_YEAR,
  formatCountdown,
  formatLocalDateTime,
} from '../data/worldCities';
import {
  MAP_HEIGHT,
  MAP_WIDTH,
  WORLD_MAP_DOTS,
  projectLonLat,
} from '../data/worldMapDots';

interface FireworkBurst {
  key: string;
  x: number;
  y: number;
  color: string;
  big?: boolean;
}

interface ConfettiPiece {
  id: number;
  leftPct: number;
  color: string;
  dur: string;
  delay: string;
  size: number;
}

const SPARK_COLORS = ['#ffe57f', '#ff9b71', '#88f5c7', '#ffd166', '#9ad9ff', '#ff85b3'];
const SPARK_ANGLES = Array.from({length: 12}, (_, i) => (i * Math.PI * 2) / 12);
const PREVIEW_DURATION_MS = 22000; // 約 22 秒快轉完整個跨年夜

// 預先計算固定彩帶位置，避免重渲染跳動
const CONFETTI_PIECES: ConfettiPiece[] = Array.from({length: 28}, (_, i) => ({
  id: i,
  leftPct: (i * 3.6 + 2) % 98,
  color: SPARK_COLORS[i % SPARK_COLORS.length],
  dur: `${2.6 + (i % 5) * 0.45}s`,
  delay: `${(i % 7) * 0.35}s`,
  size: i % 3 === 0 ? 8 : 6,
}));

// 依照 10 個城市的跨年時刻與實際投影 x 座標建立單調遞減對照表
// 確保「跨年線碰到城市」與「該城市跨年亮燈放煙火」完全同步！
const LINE_KEYFRAMES: {ms: number; x: number}[] = [
  {ms: PREVIEW_START_MS, x: MAP_WIDTH - 4},
  ...CITIES_BY_ORDER.map((city) => ({
    ms: city.targetUtcMs,
    x: projectLonLat(city.lon, city.lat).x,
  })),
  {ms: PREVIEW_END_MS, x: 4},
];

function getMidnightLineX(ms: number): number | null {
  if (ms < PREVIEW_START_MS || ms > PREVIEW_END_MS) {
    return null;
  }
  for (let i = 0; i < LINE_KEYFRAMES.length - 1; i++) {
    const a = LINE_KEYFRAMES[i];
    const b = LINE_KEYFRAMES[i + 1];
    if (ms >= a.ms && ms <= b.ms) {
      const span = b.ms - a.ms;
      const t = span > 0 ? (ms - a.ms) / span : 0;
      return a.x + (b.x - a.x) * t;
    }
  }
  return 4;
}

export function WorldCountdownMap() {
  const [selectedCityId, setSelectedCityId] = useState<string>(DEFAULT_CITY_ID);
  const [mode, setMode] = useState<'live' | 'preview'>('live');
  const [isPlaying, setIsPlaying] = useState(false);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [previewMs, setPreviewMs] = useState<number>(PREVIEW_START_MS);
  const [bursts, setBursts] = useState<FireworkBurst[]>([]);
  const [finaleDismissed, setFinaleDismissed] = useState(false);

  const prevCrossedRef = useRef<Set<string>>(new Set());
  const rafRef = useRef<number | null>(null);
  const lastFrameRef = useRef<number | null>(null);
  const burstSeqRef = useRef(0);
  const burstTimersRef = useRef<number[]>([]);

  const activeTimeMs = mode === 'live' ? nowMs : previewMs;
  const isPreview = mode === 'preview';

  const selectedCity = useMemo(
    () =>
      CITIES_BY_ORDER.find((c) => c.id === selectedCityId) ??
      CITIES_BY_ORDER[0],
    [selectedCityId],
  );

  const cityPositions = useMemo(
    () =>
      CITIES_BY_ORDER.map((city) => ({
        ...city,
        pos: projectLonLat(city.lon, city.lat),
      })),
    [],
  );

  const crossedCount = CITIES_BY_ORDER.filter(
    (c) => activeTimeMs >= c.targetUtcMs,
  ).length;
  const allCrossed = crossedCount === CITIES_BY_ORDER.length;

  // 跨年線 X 座標：預覽時必定顯示；即時模式若剛好落在跨年夜區間也會顯示
  const midnightLineX = isPreview
    ? getMidnightLineX(previewMs)
    : getMidnightLineX(nowMs);

  const triggerFireworkAt = useCallback(
    (x: number, y: number, keyPrefix: string, big = false) => {
      burstSeqRef.current += 1;
      const key = `${keyPrefix}-${burstSeqRef.current}`;
      const color = SPARK_COLORS[burstSeqRef.current % SPARK_COLORS.length];

      setBursts((prev) => [...prev.slice(-22), {key, x, y, color, big}]);

      const timerId = window.setTimeout(() => {
        setBursts((prev) => prev.filter((item) => item.key !== key));
      }, 1350);
      burstTimersRef.current.push(timerId);
    },
    [],
  );

  const triggerCityFirework = useCallback(
    (cityId: string, big = false) => {
      const city = CITIES_BY_ORDER.find((c) => c.id === cityId);
      if (!city) return;
      const {x, y} = projectLonLat(city.lon, city.lat);
      triggerFireworkAt(x, y, cityId, big);
    },
    [triggerFireworkAt],
  );

  useEffect(() => {
    return () => {
      burstTimersRef.current.forEach((id) => window.clearTimeout(id));
      burstTimersRef.current = [];
    };
  }, []);

  // 即時模式每秒更新真實時間
  useEffect(() => {
    if (mode !== 'live') return;
    setNowMs(Date.now());
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, [mode]);

  // 預覽快轉播放動畫
  useEffect(() => {
    if (!isPlaying || mode !== 'preview') {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      lastFrameRef.current = null;
      return;
    }

    const totalSpan = PREVIEW_END_MS - PREVIEW_START_MS;
    const speed = totalSpan / PREVIEW_DURATION_MS;

    const tick = (frameTime: number) => {
      if (lastFrameRef.current === null) {
        lastFrameRef.current = frameTime;
      }
      const dt = Math.min(100, frameTime - lastFrameRef.current);
      lastFrameRef.current = frameTime;

      setPreviewMs((prev) => {
        const next = prev + dt * speed;
        if (next >= PREVIEW_END_MS) {
          setIsPlaying(false);
          return PREVIEW_END_MS;
        }
        return next;
      });

      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);

    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      lastFrameRef.current = null;
    };
  }, [isPlaying, mode]);

  // 偵測哪些城市剛被跨年線經過並跨入 2027，施放煙火慶祝
  useEffect(() => {
    const crossedNow = new Set<string>();
    const newlyCrossed: string[] = [];

    for (const city of CITIES_BY_ORDER) {
      if (activeTimeMs >= city.targetUtcMs) {
        crossedNow.add(city.id);
        if (!prevCrossedRef.current.has(city.id)) {
          newlyCrossed.push(city.id);
        }
      }
    }

    prevCrossedRef.current = crossedNow;
    newlyCrossed.forEach((id) => triggerCityFirework(id, true));

    if (crossedNow.size < CITIES_BY_ORDER.length) {
      setFinaleDismissed(false);
    }
  }, [activeTimeMs, triggerCityFirework]);

  // 已跨年地區在預覽中持續綻放零星小煙火
  useEffect(() => {
    if (!isPreview || !isPlaying || crossedCount === 0 || allCrossed) return;
    const id = window.setInterval(() => {
      const crossed = CITIES_BY_ORDER.filter(
        (c) => activeTimeMs >= c.targetUtcMs,
      );
      if (crossed.length === 0) return;
      const pick = crossed[Math.floor(Math.random() * crossed.length)];
      triggerCityFirework(pick.id, false);
    }, 1100);
    return () => window.clearInterval(id);
  }, [isPreview, isPlaying, crossedCount, allCrossed, activeTimeMs, triggerCityFirework]);

  // 全球 10 城皆跨年成功：施放特殊滿版盛大煙火秀
  useEffect(() => {
    if (!allCrossed) return;

    // 立刻來一波齊放煙火
    const kickoff = CITIES_BY_ORDER.slice(0, 5);
    kickoff.forEach((city, idx) => {
      const tid = window.setTimeout(() => {
        triggerCityFirework(city.id, true);
      }, idx * 140);
      burstTimersRef.current.push(tid);
    });

    const intervalId = window.setInterval(() => {
      const randX = 90 + Math.random() * (MAP_WIDTH - 180);
      const randY = 70 + Math.random() * (MAP_HEIGHT - 160);
      triggerFireworkAt(randX, randY, 'finale', true);
    }, 520);

    return () => window.clearInterval(intervalId);
  }, [allCrossed, triggerCityFirework, triggerFireworkAt]);

  const handleSelectCity = (cityId: string) => {
    setSelectedCityId(cityId);
    const city = CITIES_BY_ORDER.find((c) => c.id === cityId);
    if (city && activeTimeMs >= city.targetUtcMs) {
      triggerCityFirework(cityId, true);
    }
  };

  const handleTogglePreview = () => {
    if (mode === 'preview' && isPlaying) {
      setIsPlaying(false);
      return;
    }

    if (mode === 'live' || previewMs >= PREVIEW_END_MS - 1000) {
      prevCrossedRef.current = new Set();
      setFinaleDismissed(false);
      setPreviewMs(PREVIEW_START_MS);
    }
    setMode('preview');
    setIsPlaying(true);
  };

  const handleReplayPreview = () => {
    prevCrossedRef.current = new Set();
    setFinaleDismissed(false);
    setMode('preview');
    setPreviewMs(PREVIEW_START_MS);
    setIsPlaying(true);
  };

  const handleSliderChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const nextMs = Number(event.target.value);
    setMode('preview');
    setIsPlaying(false);
    setPreviewMs(nextMs);
  };

  const handleGoLive = () => {
    setIsPlaying(false);
    setMode('live');
    setFinaleDismissed(false);
    const current = Date.now();
    prevCrossedRef.current = new Set(
      CITIES_BY_ORDER.filter((c) => current >= c.targetUtcMs).map((c) => c.id),
    );
    setNowMs(current);
  };

  const remainingMs = selectedCity.targetUtcMs - activeTimeMs;
  const selectedCrossed = remainingMs <= 0;
  const countdown = formatCountdown(remainingMs);
  const labelShiftLeft = midnightLineX !== null && midnightLineX > MAP_WIDTH - 130;

  return (
    <div className="mc-panel p-5 sm:p-8">
      {/* Header row */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-milk-border pb-5">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="font-serif text-xl font-semibold tracking-tight text-cocoa sm:text-2xl">
              全球時區倒數地圖
            </h2>
            {isPreview ? (
              <span className="border-2 border-[#9e6b14] bg-[#ffe073] px-2.5 py-0.5 text-xs font-semibold text-[#2a1d06]">
                預覽中
              </span>
            ) : (
              <span className="mc-slot px-2.5 py-0.5 text-xs font-medium text-cocoa-muted">
                即時
              </span>
            )}
          </div>
          <p className="mt-2 text-sm text-cocoa-muted">
            {allCrossed
              ? `全球 ${CITIES_BY_ORDER.length} 個城市都已跨入 ${TARGET_YEAR} 年！`
              : isPreview
                ? `目前為預覽時間（並非真實時間）· 跨年線經過即跨年 · 已亮燈 ${crossedCount} / ${CITIES_BY_ORDER.length} 城`
                : `倒數至各城市當地 ${TARGET_YEAR} 年 1 月 1 日 00:00（IANA 時區自動處理夏令時間）`}
          </p>
        </div>

        <label className="flex items-center gap-2 text-sm text-cocoa-muted">
          <span className="shrink-0 whitespace-nowrap">選擇城市</span>
          <select
            value={selectedCityId}
            onChange={(event) => handleSelectCity(event.target.value)}
            aria-label="選擇倒數城市"
            className="mc-slot min-h-[40px] px-3 py-1.5 text-sm font-medium text-cocoa focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-milk-accent"
          >
            {CITIES_BY_ORDER.map((city) => (
              <option key={city.id} value={city.id}>
                {city.name}
                {activeTimeMs >= city.targetUtcMs ? '（已跨年）' : ''}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Selected city countdown display */}
      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-cocoa-muted">
            <span className="font-serif text-lg font-semibold text-cocoa">
              {selectedCity.name}
            </span>
            <span className="mx-2" aria-hidden="true">
              ·
            </span>
            <span>{selectedCity.timeZone}</span>
          </p>
          <p className="mt-1 text-xs tabular-nums text-cocoa-muted">
            當地{isPreview ? '預覽' : '目前'}時間：
            {formatLocalDateTime(activeTimeMs, selectedCity.timeZone)}
          </p>
        </div>

        {selectedCrossed ? (
          <div className="mc-slot px-4 py-3 text-center sm:text-right">
            <p className="font-serif text-xl font-semibold text-cocoa sm:text-2xl">
              {selectedCity.name} 已跨入 {TARGET_YEAR}！
            </p>
          </div>
        ) : (
          <div
            className="grid grid-cols-4 gap-2 sm:gap-3"
            aria-live={isPreview ? 'off' : 'polite'}
          >
            {[
              {value: countdown.days, unit: '天'},
              {value: countdown.hours, unit: '時'},
              {value: countdown.minutes, unit: '分'},
              {value: countdown.seconds, unit: '秒'},
            ].map((part) => (
              <div
                key={part.unit}
                className="mc-slot min-w-[60px] px-3 py-2 text-center sm:min-w-[70px]"
              >
                <div className="font-serif text-xl font-semibold tabular-nums leading-tight text-cocoa sm:text-2xl">
                  {part.value}
                </div>
                <div className="mt-0.5 text-[11px] text-cocoa-muted">
                  {part.unit}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Golden dot-matrix world map (pure SVG, zero external services) */}
      <div className="mc-image-frame relative mt-6 overflow-hidden bg-[#0e1120]">
        <svg
          viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
          role="img"
          aria-label="金色點陣世界地圖，顯示跨年線與十個城市的 2027 跨年煙火狀態"
          className="block h-auto w-full"
        >
          <defs>
            <radialGradient id="map-bg-glow" cx="52%" cy="48%" r="60%">
              <stop offset="0%" stopColor="#1d2442" />
              <stop offset="100%" stopColor="#0d101d" />
            </radialGradient>
            <radialGradient id="city-gold-halo" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffe57f" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#f0b429" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="nye-zone-wash" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#ffe073" stopOpacity="0.24" />
              <stop offset="22%" stopColor="#ffd166" stopOpacity="0.1" />
              <stop offset="100%" stopColor="#ffd166" stopOpacity="0.06" />
            </linearGradient>
            <linearGradient id="nye-line-glow" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#ffe57f" stopOpacity="0" />
              <stop offset="50%" stopColor="#ffe57f" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#ffe57f" stopOpacity="0" />
            </linearGradient>
          </defs>

          <rect width={MAP_WIDTH} height={MAP_HEIGHT} fill="url(#map-bg-glow)" />

          {/* Already-crossed 2027 golden zone east of the midnight line */}
          {allCrossed ? (
            <rect
              x={0}
              y={0}
              width={MAP_WIDTH}
              height={MAP_HEIGHT}
              fill="rgba(255, 224, 115, 0.1)"
            />
          ) : (
            midnightLineX !== null && (
              <rect
                x={midnightLineX}
                y={0}
                width={Math.max(0, MAP_WIDTH - midnightLineX)}
                height={MAP_HEIGHT}
                fill="url(#nye-zone-wash)"
              />
            )
          )}

          {/* Subtle graticule lines */}
          {[120, 240, 360].map((y) => (
            <line
              key={`lat-${y}`}
              x1={0}
              y1={y}
              x2={MAP_WIDTH}
              y2={y}
              stroke="rgba(240, 196, 81, 0.08)"
              strokeWidth={1}
            />
          ))}
          {[200, 400, 600, 800].map((x) => (
            <line
              key={`lon-${x}`}
              x1={x}
              y1={0}
              x2={x}
              y2={MAP_HEIGHT}
              stroke="rgba(240, 196, 81, 0.08)"
              strokeWidth={1}
            />
          ))}

          {/* Dot-matrix continents in gold — dots east of the midnight line light up brightly */}
          <g>
            {WORLD_MAP_DOTS.map((dot, idx) => {
              const dotCrossed =
                allCrossed || (midnightLineX !== null && dot.x >= midnightLineX);
              return (
                <circle
                  key={idx}
                  cx={dot.x}
                  cy={dot.y}
                  r={dotCrossed ? 2.85 : 2.35}
                  fill={dotCrossed ? '#ffe27a' : '#c99b3d'}
                  opacity={dotCrossed ? 0.92 : 0.48}
                />
              );
            })}
          </g>

          {/* Moving New Year Midnight Line (跨年線) */}
          {midnightLineX !== null && !allCrossed && (
            <g className="mc-midnight-line" aria-hidden="true">
              <rect
                x={midnightLineX - 18}
                y={0}
                width={36}
                height={MAP_HEIGHT}
                fill="url(#nye-line-glow)"
              />
              <line
                x1={midnightLineX}
                y1={0}
                x2={midnightLineX}
                y2={MAP_HEIGHT}
                stroke="#fff4b8"
                strokeWidth={2.6}
                strokeDasharray="6 4"
              />
              <rect
                x={labelShiftLeft ? midnightLineX - 110 : midnightLineX + 6}
                y={10}
                width={104}
                height={24}
                fill="#ffe073"
                stroke="#85580f"
                strokeWidth={1.5}
              />
              <text
                x={labelShiftLeft ? midnightLineX - 58 : midnightLineX + 58}
                y={26}
                textAnchor="middle"
                fontSize={12}
                fontWeight={700}
                fill="#2a1d06"
              >
                {TARGET_YEAR} 跨年線
              </text>
            </g>
          )}

          {/* Firework bursts */}
          <g aria-hidden="true">
            {bursts.map((burst) => (
              <g key={burst.key} transform={`translate(${burst.x}, ${burst.y})`}>
                {SPARK_ANGLES.map((angle, i) => {
                  const baseDist = burst.big ? 44 : 28;
                  const dist = i % 2 === 0 ? baseDist : baseDist * 0.65;
                  const fx = `${(Math.cos(angle) * dist).toFixed(1)}px`;
                  const fy = `${(Math.sin(angle) * dist).toFixed(1)}px`;
                  return (
                    <circle
                      key={i}
                      r={burst.big ? (i % 2 === 0 ? 3.5 : 2.5) : i % 2 === 0 ? 2.6 : 1.9}
                      fill={burst.color}
                      className="fw-spark"
                      style={
                        {
                          '--fx-x': fx,
                          '--fx-y': fy,
                        } as React.CSSProperties
                      }
                    />
                  );
                })}
              </g>
            ))}
          </g>

          {/* City markers + non-overlapping labels */}
          <g>
            {cityPositions.map((city) => {
              const crossed = activeTimeMs >= city.targetUtcMs;
              const isSelected = city.id === selectedCityId;
              const lx = city.pos.x + city.labelOffset.dx;
              const ly = city.pos.y + city.labelOffset.dy;

              return (
                <g
                  key={city.id}
                  onClick={() => handleSelectCity(city.id)}
                  role="button"
                  tabIndex={0}
                  aria-label={`${city.name}${crossed ? '（已跨年）' : ''}`}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      handleSelectCity(city.id);
                    }
                  }}
                  className="cursor-pointer outline-none"
                >
                  {/* Enlarged transparent touch target for mobile */}
                  <circle
                    cx={city.pos.x}
                    cy={city.pos.y}
                    r={22}
                    fill="transparent"
                  />

                  {/* Leader line separating close labels */}
                  <line
                    x1={city.pos.x}
                    y1={city.pos.y}
                    x2={lx + (city.labelOffset.anchor === 'end' ? 2 : -2)}
                    y2={ly - 3}
                    stroke={
                      crossed
                        ? 'rgba(255, 229, 127, 0.75)'
                        : 'rgba(245, 241, 228, 0.4)'
                    }
                    strokeWidth={1}
                  />

                  {/* Glowing halo for crossed cities */}
                  {crossed && (
                    <>
                      <circle
                        cx={city.pos.x}
                        cy={city.pos.y}
                        r={19}
                        fill="url(#city-gold-halo)"
                      />
                      <circle
                        cx={city.pos.x}
                        cy={city.pos.y}
                        r={9.5}
                        fill="none"
                        stroke="#ffe57f"
                        strokeWidth={1.8}
                        className="city-pulse"
                      />
                    </>
                  )}

                  {/* Selected city outer ring */}
                  {isSelected && (
                    <circle
                      cx={city.pos.x}
                      cy={city.pos.y}
                      r={11}
                      fill="none"
                      stroke="#77f0c4"
                      strokeWidth={2.2}
                    />
                  )}

                  {/* City dot */}
                  <circle
                    cx={city.pos.x}
                    cy={city.pos.y}
                    r={crossed ? 6.2 : 5}
                    fill={crossed ? '#ffe57f' : '#f5f1e4'}
                    stroke="#0d101d"
                    strokeWidth={1.8}
                  />

                  {/* Label with dark halo so text stays sharp over dots */}
                  <text
                    x={lx}
                    y={ly}
                    textAnchor={city.labelOffset.anchor}
                    fontSize={13}
                    fontWeight={isSelected || crossed ? 700 : 500}
                    fill={
                      isSelected
                        ? '#77f0c4'
                        : crossed
                          ? '#ffe57f'
                          : '#f5f1e4'
                    }
                    stroke="#0d101d"
                    strokeWidth={4}
                    paintOrder="stroke"
                  >
                    {city.name}
                  </text>
                </g>
              );
            })}
          </g>
        </svg>

        {isPreview && !allCrossed && (
          <div className="pointer-events-none absolute left-3 top-3 border-2 border-[#9e6b14] bg-[#ffe073]/95 px-2.5 py-1 text-xs font-semibold text-[#2a1d06]">
            預覽中
          </div>
        )}

        {/* Grand celebration overlay when ALL cities have entered 2027 */}
        {allCrossed && !finaleDismissed && (
          <div className="absolute inset-0 flex items-center justify-center overflow-hidden bg-black/35 p-4">
            {/* Falling golden pixel confetti */}
            <div className="pointer-events-none absolute inset-0" aria-hidden="true">
              {CONFETTI_PIECES.map((piece) => (
                <span
                  key={piece.id}
                  className="mc-confetti absolute top-0 block"
                  style={
                    {
                      left: `${piece.leftPct}%`,
                      width: `${piece.size}px`,
                      height: `${piece.size}px`,
                      backgroundColor: piece.color,
                      '--cf-dur': piece.dur,
                      '--cf-delay': piece.delay,
                    } as React.CSSProperties
                  }
                />
              ))}
            </div>

            <div className="mc-finale-banner relative z-10 border-4 border-[#e5a93c] bg-[#171923]/92 px-6 py-5 text-center shadow-[6px_6px_0_rgba(0,0,0,0.6)] sm:px-9 sm:py-6">
              <p className="text-xs font-semibold tracking-wider text-[#ffe57f]">
                {isPreview ? '跨年預覽完成' : '全球同步慶祝'}
              </p>
              <h3 className="mt-2 font-serif text-2xl font-bold text-[#fff8d6] sm:text-3xl">
                全球跨入 {TARGET_YEAR} 年！
              </h3>
              <p className="mt-2 text-xs text-[#dfd8c8] sm:text-sm">
                所有城市都已被跨年線點亮，新年快樂！
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={handleReplayPreview}
                  className="mc-btn inline-flex min-h-[40px] items-center gap-1.5 px-4 py-1.5 text-xs font-medium sm:text-sm"
                >
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>再看一次</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFinaleDismissed(true)}
                  className="mc-btn-secondary inline-flex min-h-[40px] items-center px-4 py-1.5 text-xs font-medium sm:text-sm"
                >
                  繼續賞地圖
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Preview playback & timeline controls */}
      <div className="mt-6 flex flex-col gap-4 border-t border-milk-border pt-5">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleTogglePreview}
            className="mc-btn inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap px-4 py-2 text-sm font-medium"
          >
            {mode === 'preview' && isPlaying ? (
              <>
                <Pause className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>暫停預覽</span>
              </>
            ) : (
              <>
                <Play className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>預覽跨年夜</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleGoLive}
            className="mc-btn-secondary inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap px-4 py-2 text-sm font-medium"
          >
            <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>即時</span>
          </button>

          <span className="text-xs tabular-nums text-cocoa-muted">
            {isPreview
              ? `預覽 UTC：${formatLocalDateTime(previewMs, 'UTC')}`
              : '正在使用現在的真實時間'}
          </span>
        </div>

        <label className="flex flex-col gap-2">
          <span className="text-xs text-cocoa-muted">
            拖動時間滑桿（看著 {TARGET_YEAR} 跨年線由奧克蘭一路掃向洛杉磯）
          </span>
          <input
            type="range"
            min={PREVIEW_START_MS}
            max={PREVIEW_END_MS}
            step={60 * 1000}
            value={
              isPreview
                ? previewMs
                : Math.min(PREVIEW_END_MS, Math.max(PREVIEW_START_MS, nowMs))
            }
            onChange={handleSliderChange}
            aria-label="跨年夜預覽時間滑桿"
            className="h-2 w-full cursor-pointer accent-[#e5a93c]"
          />
        </label>

        {/* Quick tap city buttons sorted in New Year crossing order */}
        <div className="mt-1 flex flex-wrap gap-2">
          {CITIES_BY_ORDER.map((city, idx) => {
            const crossed = activeTimeMs >= city.targetUtcMs;
            const isSelected = city.id === selectedCityId;
            return (
              <button
                key={city.id}
                type="button"
                onClick={() => handleSelectCity(city.id)}
                aria-pressed={isSelected}
                className={`inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap px-3 py-1.5 text-xs font-medium transition-colors duration-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-milk-accent ${
                  isSelected ? 'mc-btn' : 'mc-btn-secondary'
                }`}
              >
                <span className="tabular-nums opacity-75">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span>{city.name}</span>
                {crossed && (
                  <span
                    className="inline-block h-2 w-2 rounded-full bg-[#ffe57f]"
                    aria-label="已跨年"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
