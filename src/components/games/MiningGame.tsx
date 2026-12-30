import {useCallback, useEffect, useRef, useState} from 'react';
import {OreBlockSprite, type OreType} from './PixelSprites';
import {playBoomSound, playMineSound} from '../../utils/mcAudio';

type GamePhase = 'IDLE' | 'PLAYING' | 'GAME_OVER';

interface OreConfig {
  label: string;
  points: number;
  weight: number;
  rare: boolean;
}

const ORE_TABLE: Record<OreType, OreConfig> = {
  coal: {label: '煤炭', points: 10, weight: 28, rare: false},
  iron: {label: '鐵礦', points: 20, weight: 24, rare: false},
  redstone: {label: '紅石', points: 30, weight: 16, rare: false},
  gold: {label: '金礦', points: 35, weight: 12, rare: true},
  emerald: {label: '綠寶石', points: 50, weight: 7, rare: true},
  diamond: {label: '鑽石', points: 80, weight: 5, rare: true},
  tnt: {label: 'TNT', points: -25, weight: 14, rare: false},
};

const ROUND_SECONDS = 30;
const GRID_COUNT = 12;
const BEST_SCORE_KEY = 'rich_kuo_mc_mining_best';

function pickRandomOre(): OreType {
  const entries = Object.entries(ORE_TABLE) as [OreType, OreConfig][];
  const total = entries.reduce((sum, [, cfg]) => sum + cfg.weight, 0);
  let r = Math.random() * total;
  for (const [ore, cfg] of entries) {
    r -= cfg.weight;
    if (r <= 0) return ore;
  }
  return 'coal';
}

interface MiningGameProps {
  soundEnabled: boolean;
}

export function MiningGame({soundEnabled}: MiningGameProps) {
  const [phase, setPhase] = useState<GamePhase>('IDLE');
  const [cells, setCells] = useState<(OreType | null)[]>(() =>
    Array(GRID_COUNT).fill(null),
  );
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(() => {
    try {
      const saved = localStorage.getItem(BEST_SCORE_KEY);
      return saved ? Math.max(0, parseInt(saved, 10) || 0) : 0;
    } catch {
      return 0;
    }
  });
  const [timeLeft, setTimeLeft] = useState(ROUND_SECONDS);
  const [combo, setCombo] = useState(0);
  const [feedback, setFeedback] = useState<string>('準備好就按下開始挖礦！');
  const [boomFlash, setBoomFlash] = useState(false);

  const timerRef = useRef<number | null>(null);
  const spawnRef = useRef<number | null>(null);

  const stopLoops = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (spawnRef.current !== null) {
      window.clearInterval(spawnRef.current);
      spawnRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => stopLoops();
  }, [stopLoops]);

  useEffect(() => {
    if (phase === 'GAME_OVER') {
      stopLoops();
      setCells(Array(GRID_COUNT).fill(null));
      setBestScore((prev) => {
        if (score > prev) {
          try {
            localStorage.setItem(BEST_SCORE_KEY, String(score));
          } catch {
            // ignore storage errors
          }
          return score;
        }
        return prev;
      });
    }
  }, [phase, score, stopLoops]);

  const spawnOres = useCallback(() => {
    setCells((prev) => {
      const next = [...prev];
      const activeCount = next.filter((item) => item !== null).length;
      const toSpawn = activeCount < 3 ? 2 : 1;
      const emptyIndices = next
        .map((val, idx) => (val === null ? idx : -1))
        .filter((idx) => idx >= 0);

      for (let i = 0; i < toSpawn && emptyIndices.length > 0; i++) {
        const pickIdx = Math.floor(Math.random() * emptyIndices.length);
        const slot = emptyIndices.splice(pickIdx, 1)[0];
        next[slot] = pickRandomOre();
      }

      // Occasionally clear one old ore so board stays dynamic
      if (activeCount >= 6) {
        const occupied = next
          .map((val, idx) => (val !== null ? idx : -1))
          .filter((idx) => idx >= 0);
        if (occupied.length > 0) {
          const dropSlot = occupied[Math.floor(Math.random() * occupied.length)];
          next[dropSlot] = null;
        }
      }
      return next;
    });
  }, []);

  const startGame = useCallback(() => {
    stopLoops();
    setScore(0);
    setCombo(0);
    setTimeLeft(ROUND_SECONDS);
    setBoomFlash(false);
    setFeedback('快點挖礦！小心別敲到 TNT！');
    setPhase('PLAYING');

    const initial = Array<OreType | null>(GRID_COUNT).fill(null);
    const seedSlots = new Set<number>();
    while (seedSlots.size < 3) {
      seedSlots.add(Math.floor(Math.random() * GRID_COUNT));
    }
    seedSlots.forEach((idx) => {
      initial[idx] = pickRandomOre();
    });
    setCells(initial);

    timerRef.current = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setPhase('GAME_OVER');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    spawnRef.current = window.setInterval(spawnOres, 850);
  }, [spawnOres, stopLoops]);

  const handleHit = (index: number) => {
    if (phase !== 'PLAYING') return;
    const ore = cells[index];
    if (!ore) return;

    const cfg = ORE_TABLE[ore];
    setCells((prev) => {
      const next = [...prev];
      next[index] = null;
      return next;
    });

    if (ore === 'tnt') {
      if (soundEnabled) playBoomSound();
      setCombo(0);
      setScore((prev) => Math.max(0, prev + cfg.points));
      setTimeLeft((prev) => {
        const nextTime = Math.max(0, prev - 3);
        if (nextTime === 0) setPhase('GAME_OVER');
        return nextTime;
      });
      setFeedback('砰！敲到 TNT（-25 分，-3 秒）');
      setBoomFlash(true);
      window.setTimeout(() => setBoomFlash(false), 220);
      return;
    }

    if (soundEnabled) playMineSound(cfg.rare);
    setCombo((prevCombo) => {
      const nextCombo = prevCombo + 1;
      const bonus = nextCombo >= 3 ? Math.min(25, (nextCombo - 2) * 5) : 0;
      setScore((prevScore) => prevScore + cfg.points + bonus);
      setFeedback(
        bonus > 0
          ? `挖到${cfg.label}！+${cfg.points}（連擊 +${bonus}）`
          : `挖到${cfg.label}！+${cfg.points}`,
      );
      return nextCombo;
    });
  };

  return (
    <div className="mc-panel p-5 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-milk-border pb-5">
        <div>
          <h3 className="font-serif text-xl font-semibold text-cocoa">
            挖礦挑戰
          </h3>
          <p className="mt-1 text-sm text-cocoa-muted">
            30 秒內點擊礦石拿高分，避開 TNT 炸藥！
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <div className="mc-slot px-3 py-2 text-center">
            <div className="text-[11px] text-cocoa-muted">分數</div>
            <div className="mt-0.5 font-serif text-base font-semibold tabular-nums text-cocoa">
              {score}
            </div>
          </div>
          <div className="mc-slot px-3 py-2 text-center">
            <div className="text-[11px] text-cocoa-muted">最高</div>
            <div className="mt-0.5 font-serif text-base font-semibold tabular-nums text-cocoa">
              {bestScore}
            </div>
          </div>
          <div className="mc-slot px-3 py-2 text-center">
            <div className="text-[11px] text-cocoa-muted">時間</div>
            <div className="mt-0.5 font-serif text-base font-semibold tabular-nums text-cocoa">
              {timeLeft}s
            </div>
          </div>
          <div className="mc-slot px-3 py-2 text-center">
            <div className="text-[11px] text-cocoa-muted">連擊</div>
            <div className="mt-0.5 font-serif text-base font-semibold tabular-nums text-cocoa">
              x{combo}
            </div>
          </div>
        </div>
      </div>

      <div
        className={`mt-6 transition-transform duration-150 ${
          boomFlash ? 'translate-x-1 opacity-90' : ''
        }`}
      >
        {phase === 'IDLE' ? (
          <div className="mc-slot flex flex-col items-center justify-center gap-5 px-6 py-12 text-center">
            <div className="flex items-center gap-3">
              <div className="mc-image-frame h-11 w-11">
                <OreBlockSprite type="diamond" />
              </div>
              <div className="mc-image-frame h-11 w-11">
                <OreBlockSprite type="emerald" />
              </div>
              <div className="mc-image-frame h-11 w-11">
                <OreBlockSprite type="gold" />
              </div>
              <div className="mc-image-frame h-11 w-11">
                <OreBlockSprite type="tnt" />
              </div>
            </div>
            <p className="max-w-md text-sm leading-[1.8] text-cocoa-muted">
              鑽石 +80、綠寶石 +50、金礦 +35、紅石 +30、鐵礦 +20、煤炭 +10。
              連續挖到礦石還能疊加連擊加成，敲到 TNT 會扣分又扣秒數。
            </p>
            <button
              type="button"
              onClick={startGame}
              className="mc-btn min-h-[44px] px-7 py-2.5 text-sm font-medium"
            >
              開始挖礦
            </button>
          </div>
        ) : phase === 'GAME_OVER' ? (
          <div className="mc-slot flex flex-col items-center justify-center gap-4 px-6 py-12 text-center">
            <p className="text-sm text-cocoa-muted">時間到！</p>
            <p className="font-serif text-3xl font-semibold tabular-nums text-cocoa">
              {score} 分
            </p>
            <p className="text-sm text-cocoa-muted">
              歷史最高：<span className="tabular-nums">{bestScore}</span> 分
            </p>
            <button
              type="button"
              onClick={startGame}
              className="mc-btn mt-2 min-h-[44px] px-7 py-2.5 text-sm font-medium"
            >
              再玩一次
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 sm:gap-4">
            {cells.map((ore, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleHit(idx)}
                aria-label={ore ? `點擊挖取${ORE_TABLE[ore].label}` : '一般石頭'}
                className={`mc-image-frame relative flex aspect-square min-h-[68px] items-center justify-center overflow-hidden p-0 transition-transform duration-100 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-milk-accent ${
                  ore ? 'cursor-pointer' : 'cursor-default opacity-80'
                }`}
              >
                <OreBlockSprite type={ore ?? 'stone'} />
                {ore && (
                  <span className="absolute bottom-1 right-1 bg-black/70 px-1.5 py-0.5 text-[11px] font-medium leading-none text-white tabular-nums">
                    {ore === 'tnt' ? 'TNT' : `+${ORE_TABLE[ore].points}`}
                  </span>
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm text-cocoa-muted">
        <span>{feedback}</span>
        {phase === 'PLAYING' && (
          <button
            type="button"
            onClick={() => setPhase('GAME_OVER')}
            className="mc-btn-secondary min-h-[38px] px-3.5 py-1.5 text-xs font-medium"
          >
            提前結算
          </button>
        )}
      </div>
    </div>
  );
}
