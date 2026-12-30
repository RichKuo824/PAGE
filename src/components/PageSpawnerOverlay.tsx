import {useCallback, useEffect, useRef, useState} from 'react';
import {Eye, EyeOff, Package, X} from 'lucide-react';
import {
  MOB_LIST,
  ORE_LIST,
  SpawnerMobSprite,
  SpawnerOreSprite,
  type SpawnMobKind,
  type SpawnOreKind,
} from './SpawnerSprites';
import {
  playBreakSound,
  playCraftSuccessSound,
  playMineSound,
} from '../utils/mcAudio';
import {applyMinecraftCursorVars} from '../utils/mcCursors';

const LOOT_STORAGE_KEY = 'mc_world_loot_v1';
const MAX_ACTIVE_ENTITIES = 4;
const XP_PER_LEVEL = 100;

// Hold-to-mine durations (ms) scaled by ore rarity
const ORE_MINE_DURATION_MS: Record<SpawnOreKind, number> = {
  coal: 650,
  iron: 850,
  gold: 1050,
  diamond: 1250,
  emerald: 1250,
};

interface ActiveEntity {
  uid: string;
  category: 'mob' | 'ore';
  kind: SpawnMobKind | SpawnOreKind;
  name: string;
  hp: number;
  maxHp: number;
  xp: number;
  xPct: number;
  yPct: number;
  hitKey: number;
}

interface BurstFx {
  uid: string;
  xPct: number;
  yPct: number;
  particles: Array<{dx: number; dy: number; color: string; size: number}>;
}

interface FloatDrop {
  uid: string;
  xPct: number;
  yPct: number;
  xp: number;
  oreName?: string;
  oreColor?: string;
}

interface PlayerLootStats {
  xp: number;
  kills: number;
  ores: Record<SpawnOreKind, number>;
}

const DEFAULT_STATS: PlayerLootStats = {
  xp: 0,
  kills: 0,
  ores: {coal: 0, iron: 0, gold: 0, diamond: 0, emerald: 0},
};

const SAFE_SPAWN_SLOTS: Array<{xPct: number; yPct: number}> = [
  {xPct: 4.5, yPct: 24},
  {xPct: 95.5, yPct: 26},
  {xPct: 5, yPct: 46},
  {xPct: 95, yPct: 48},
  {xPct: 4.5, yPct: 68},
  {xPct: 95.5, yPct: 70},
  {xPct: 8, yPct: 35},
  {xPct: 92, yPct: 37},
  {xPct: 8.5, yPct: 58},
  {xPct: 91.5, yPct: 60},
];

function loadStats(): PlayerLootStats {
  if (typeof window === 'undefined') return DEFAULT_STATS;
  try {
    const raw = window.localStorage.getItem(LOOT_STORAGE_KEY);
    if (!raw) return DEFAULT_STATS;
    const p = JSON.parse(raw) as Partial<PlayerLootStats>;
    return {
      xp: typeof p.xp === 'number' && p.xp >= 0 ? p.xp : 0,
      kills: typeof p.kills === 'number' && p.kills >= 0 ? p.kills : 0,
      ores: {
        coal: typeof p.ores?.coal === 'number' ? p.ores.coal : 0,
        iron: typeof p.ores?.iron === 'number' ? p.ores.iron : 0,
        gold: typeof p.ores?.gold === 'number' ? p.ores.gold : 0,
        diamond: typeof p.ores?.diamond === 'number' ? p.ores.diamond : 0,
        emerald: typeof p.ores?.emerald === 'number' ? p.ores.emerald : 0,
      },
    };
  } catch {
    return DEFAULT_STATS;
  }
}

function saveStats(stats: PlayerLootStats): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LOOT_STORAGE_KEY, JSON.stringify(stats));
  } catch {
    // Ignore storage restriction safely
  }
}

let entitySeq = 1;

function createRandomEntity(existing: ActiveEntity[]): ActiveEntity {
  const occupied = new Set(existing.map((e) => `${Math.round(e.xPct)},${Math.round(e.yPct)}`));
  const open = SAFE_SPAWN_SLOTS.filter((s) => !occupied.has(`${Math.round(s.xPct)},${Math.round(s.yPct)}`));
  const pool = open.length > 0 ? open : SAFE_SPAWN_SLOTS;
  const slot = pool[Math.floor(Math.random() * pool.length)];

  const isMob = Math.random() < 0.48;
  if (isMob) {
    const meta = MOB_LIST[Math.floor(Math.random() * MOB_LIST.length)];
    return {
      uid: `mob-${Date.now()}-${entitySeq++}`,
      category: 'mob',
      kind: meta.kind,
      name: meta.name,
      hp: meta.hp,
      maxHp: meta.hp,
      xp: meta.xp,
      xPct: slot.xPct,
      yPct: slot.yPct,
      hitKey: 0,
    };
  }

  const r = Math.random();
  const oreMeta =
    r < 0.3
      ? ORE_LIST[0]
      : r < 0.58
        ? ORE_LIST[1]
        : r < 0.78
          ? ORE_LIST[2]
          : r < 0.91
            ? ORE_LIST[3]
            : ORE_LIST[4];

  return {
    uid: `ore-${Date.now()}-${entitySeq++}`,
    category: 'ore',
    kind: oreMeta.kind,
    name: oreMeta.name,
    hp: oreMeta.hp,
    maxHp: oreMeta.hp,
    xp: oreMeta.xp,
    xPct: slot.xPct,
    yPct: slot.yPct,
    hitKey: 0,
  };
}

function makeBurst(xPct: number, yPct: number, colors: string[]): BurstFx {
  const particles = Array.from({length: 10}, (_, i) => {
    const a = (Math.PI * 2 * i) / 10 + (Math.random() - 0.5) * 0.3;
    const dist = 28 + Math.random() * 44;
    return {
      dx: Math.round(Math.cos(a) * dist),
      dy: Math.round(Math.sin(a) * dist),
      color: colors[i % colors.length],
      size: 6 + (i % 3) * 2,
    };
  });
  return {uid: `fx-${Date.now()}-${entitySeq++}`, xPct, yPct, particles};
}

function BlockCrackOverlay({progress}: {progress: number}) {
  if (progress <= 0) return null;
  const stage = progress >= 0.75 ? 4 : progress >= 0.5 ? 3 : progress >= 0.25 ? 2 : 1;

  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    >
      <g stroke="#141414" strokeWidth="1" fill="none" opacity="0.88">
        <path d="M8 8 L6 5 L4 6" />
        {stage >= 2 && <path d="M8 8 L11 6 L13 4" />}
        {stage >= 3 && (
          <>
            <path d="M8 8 L10 11 L12 13" />
            <path d="M6 5 L7 2" />
          </>
        )}
        {stage >= 4 && (
          <>
            <path d="M8 8 L5 10 L3 13" />
            <path d="M11 6 L14 8" />
            <path d="M5 10 L2 9" />
          </>
        )}
      </g>
    </svg>
  );
}

export function PageSpawnerOverlay() {
  const [enabled, setEnabled] = useState(true);
  const [bagOpen, setBagOpen] = useState(false);
  const [stats, setStats] = useState<PlayerLootStats>(() => loadStats());
  const [entities, setEntities] = useState<ActiveEntity[]>(() => {
    const initial: ActiveEntity[] = [];
    for (let i = 0; i < MAX_ACTIVE_ENTITIES; i++) {
      initial.push(createRandomEntity(initial));
    }
    return initial;
  });
  const [bursts, setBursts] = useState<BurstFx[]>([]);
  const [drops, setDrops] = useState<FloatDrop[]>([]);

  // Hold-to-mine state
  const [miningUid, setMiningUid] = useState<string | null>(null);
  const [miningProgress, setMiningProgress] = useState(0);

  const timersRef = useRef<number[]>([]);
  const miningIntervalRef = useRef<number | null>(null);
  const miningSoundTickRef = useRef(0);
  const miningTargetRef = useRef<ActiveEntity | null>(null);
  const entitiesRef = useRef<ActiveEntity[]>(entities);
  entitiesRef.current = entities;

  // Apply pixel-exact Diamond Sword & Diamond Pickaxe cursor CSS variables
  useEffect(() => {
    applyMinecraftCursorVars();
  }, []);

  useEffect(() => {
    saveStats(stats);
  }, [stats]);

  const stopMining = useCallback(() => {
    if (miningIntervalRef.current !== null) {
      window.clearInterval(miningIntervalRef.current);
      miningIntervalRef.current = null;
    }
    miningTargetRef.current = null;
    setMiningUid(null);
    setMiningProgress(0);
  }, []);

  useEffect(() => {
    return () => {
      if (miningIntervalRef.current !== null) {
        window.clearInterval(miningIntervalRef.current);
      }
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const scheduleLater = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
  }, []);

  const completeOreMine = useCallback(
    (target: ActiveEntity) => {
      stopMining();
      setEntities((prev) => prev.filter((e) => e.uid !== target.uid));

      const oreMeta = ORE_LIST.find((o) => o.kind === target.kind) ?? ORE_LIST[0];
      if (oreMeta.rare) playCraftSuccessSound();
      else playMineSound(true);

      const burst = makeBurst(target.xPct, target.yPct, oreMeta.particleColors);
      const drop: FloatDrop = {
        uid: `drop-${Date.now()}-${entitySeq++}`,
        xPct: target.xPct,
        yPct: target.yPct,
        xp: oreMeta.xp,
        oreName: oreMeta.dropName,
        oreColor: oreMeta.dotColor,
      };
      setBursts((prev) => [...prev, burst]);
      setDrops((prev) => [...prev, drop]);
      setStats((prev) => ({
        ...prev,
        xp: prev.xp + oreMeta.xp,
        ores: {
          ...prev.ores,
          [oreMeta.kind]: (prev.ores[oreMeta.kind] ?? 0) + 1,
        },
      }));

      scheduleLater(() => {
        setBursts((prev) => prev.filter((b) => b.uid !== burst.uid));
      }, 720);
      scheduleLater(() => {
        setDrops((prev) => prev.filter((d) => d.uid !== drop.uid));
      }, 1250);
      scheduleLater(() => {
        setEntities((prev) => {
          if (prev.length >= MAX_ACTIVE_ENTITIES) return prev;
          return [...prev, createRandomEntity(prev)];
        });
      }, 2400 + Math.floor(Math.random() * 1600));
    },
    [scheduleLater, stopMining],
  );

  const startMiningOre = useCallback(
    (target: ActiveEntity) => {
      if (miningTargetRef.current?.uid === target.uid) return;
      stopMining();

      const duration =
        ORE_MINE_DURATION_MS[target.kind as SpawnOreKind] ?? 900;
      const startAt = Date.now();
      miningTargetRef.current = target;
      miningSoundTickRef.current = 0;
      setMiningUid(target.uid);
      setMiningProgress(0.04);
      playMineSound(false);

      miningIntervalRef.current = window.setInterval(() => {
        if (!entitiesRef.current.some((e) => e.uid === target.uid)) {
          stopMining();
          return;
        }
        const elapsed = Date.now() - startAt;
        const pct = Math.min(1, elapsed / duration);
        setMiningProgress(pct);

        // Soft periodic pickaxe strike sound while holding
        const nextTick = Math.floor(elapsed / 240);
        if (nextTick > miningSoundTickRef.current && pct < 0.96) {
          miningSoundTickRef.current = nextTick;
          playMineSound(false);
        }

        if (pct >= 1) {
          completeOreMine(target);
        }
      }, 35);
    },
    [completeOreMine, stopMining],
  );

  // Tap/Click to attack mobs
  const handleAttackMob = (target: ActiveEntity) => {
    const nextHp = target.hp - 1;

    if (nextHp > 0) {
      playBreakSound();
      setEntities((prev) =>
        prev.map((e) =>
          e.uid === target.uid ? {...e, hp: nextHp, hitKey: e.hitKey + 1} : e,
        ),
      );
      return;
    }

    setEntities((prev) => prev.filter((e) => e.uid !== target.uid));
    const mobMeta = MOB_LIST.find((m) => m.kind === target.kind) ?? MOB_LIST[0];
    playCraftSuccessSound();
    const burst = makeBurst(target.xPct, target.yPct, mobMeta.particleColors);
    const drop: FloatDrop = {
      uid: `drop-${Date.now()}-${entitySeq++}`,
      xPct: target.xPct,
      yPct: target.yPct,
      xp: mobMeta.xp,
    };
    setBursts((prev) => [...prev, burst]);
    setDrops((prev) => [...prev, drop]);
    setStats((prev) => ({
      ...prev,
      xp: prev.xp + mobMeta.xp,
      kills: prev.kills + 1,
    }));
    scheduleLater(() => {
      setBursts((prev) => prev.filter((b) => b.uid !== burst.uid));
    }, 720);
    scheduleLater(() => {
      setDrops((prev) => prev.filter((d) => d.uid !== drop.uid));
    }, 1250);
    scheduleLater(() => {
      setEntities((prev) => {
        if (prev.length >= MAX_ACTIVE_ENTITIES) return prev;
        return [...prev, createRandomEntity(prev)];
      });
    }, 2400 + Math.floor(Math.random() * 1600));
  };

  const level = Math.floor(stats.xp / XP_PER_LEVEL) + 1;
  const xpInLevel = stats.xp % XP_PER_LEVEL;
  const totalOres = Object.values(stats.ores).reduce((a, b) => a + b, 0);

  return (
    <>
      {enabled && (
        <div
          aria-label="頁面上的隨機小怪物與小礦物"
          className="pointer-events-none fixed inset-0 z-30 overflow-hidden"
        >
          {entities.map((entity) => {
            const isOre = entity.category === 'ore';
            const isMiningThis = isOre && miningUid === entity.uid;
            const hpPct = Math.round((entity.hp / entity.maxHp) * 100);
            const actionLabel = isOre
              ? `長按挖掘${entity.name}`
              : `點擊攻擊${entity.name}（剩餘 ${entity.hp} 血量）`;

            return (
              <button
                key={`${entity.uid}-${entity.hitKey}`}
                type="button"
                title={actionLabel}
                aria-label={actionLabel}
                onClick={(event) => {
                  event.stopPropagation();
                  if (!isOre) {
                    handleAttackMob(entity);
                  }
                }}
                onPointerDown={(event) => {
                  if (!isOre) return;
                  if (event.button !== 0 && event.pointerType === 'mouse') return;
                  event.stopPropagation();
                  event.currentTarget.setPointerCapture?.(event.pointerId);
                  startMiningOre(entity);
                }}
                onPointerUp={() => {
                  if (isOre) stopMining();
                }}
                onPointerCancel={() => {
                  if (isOre) stopMining();
                }}
                onKeyDown={(event) => {
                  if (isOre && (event.key === ' ' || event.key === 'Enter')) {
                    event.preventDefault();
                    if (!event.repeat) startMiningOre(entity);
                  }
                }}
                onKeyUp={(event) => {
                  if (isOre && (event.key === ' ' || event.key === 'Enter')) {
                    stopMining();
                  }
                }}
                onBlur={() => {
                  if (isMiningThis) stopMining();
                }}
                style={{
                  left: `${entity.xPct}%`,
                  top: `${entity.yPct}%`,
                }}
                className={`pointer-events-auto absolute flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 select-none flex-col items-center justify-center bg-transparent transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#43ebd0] sm:h-14 sm:w-14 ${
                  isOre ? 'mc-ore-target touch-none' : 'hover:scale-115 active:scale-90'
                } ${
                  isMiningThis
                    ? 'mc-ore-mining'
                    : entity.hitKey > 0
                      ? 'mc-spawner-hit'
                      : 'mc-spawner-bob'
                }`}
              >
                {/* Mob HP bar appears when damaged */}
                {!isOre && entity.hp < entity.maxHp && (
                  <span
                    aria-hidden="true"
                    className="mb-1 block h-1.5 w-10 border border-[#1a1a1a] bg-[#303030]"
                  >
                    <span
                      className="block h-full bg-[#e53935]"
                      style={{width: `${hpPct}%`}}
                    />
                  </span>
                )}

                {/* Ore mining progress bar appears while holding */}
                {isMiningThis && (
                  <span
                    aria-hidden="true"
                    className="mb-1 block h-1.5 w-11 border border-[#09201c] bg-[#242424]"
                  >
                    <span
                      className="block h-full bg-[#43ebd0]"
                      style={{width: `${Math.round(miningProgress * 100)}%`}}
                    />
                  </span>
                )}

                <span className="relative block">
                  {isOre ? (
                    <>
                      <SpawnerOreSprite
                        kind={entity.kind as SpawnOreKind}
                        className="h-9 w-9 drop-shadow-[2px_3px_0_rgba(0,0,0,0.35)] sm:h-11 sm:w-11"
                      />
                      {isMiningThis && <BlockCrackOverlay progress={miningProgress} />}
                    </>
                  ) : (
                    <SpawnerMobSprite
                      kind={entity.kind as SpawnMobKind}
                      className="h-9 w-9 drop-shadow-[2px_3px_0_rgba(0,0,0,0.35)] sm:h-11 sm:w-11"
                    />
                  )}
                </span>
              </button>
            );
          })}

          {/* Pixel debris burst particles */}
          {bursts.map((b) => (
            <div
              key={b.uid}
              aria-hidden="true"
              style={{left: `${b.xPct}%`, top: `${b.yPct}%`}}
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
            >
              {b.particles.map((p, idx) => (
                <span
                  key={idx}
                  className="mc-spawner-debris absolute block border border-black/25"
                  style={
                    {
                      width: `${p.size}px`,
                      height: `${p.size}px`,
                      backgroundColor: p.color,
                      '--dx': `${p.dx}px`,
                      '--dy': `${p.dy}px`,
                    } as React.CSSProperties
                  }
                />
              ))}
            </div>
          ))}

          {/* Floating XP orbs & dropped ore badges */}
          {drops.map((d) => (
            <div
              key={d.uid}
              aria-hidden="true"
              style={{left: `${d.xPct}%`, top: `${d.yPct}%`}}
              className="mc-spawner-float pointer-events-none absolute flex flex-col items-center gap-0.5 whitespace-nowrap"
            >
              {d.oreName && (
                <span className="inline-flex items-center gap-1 border border-[#2b2114] bg-[#fff8e0] px-2 py-0.5 text-[11px] font-bold text-[#2b1e14] shadow">
                  <span
                    className="inline-block h-2.5 w-2.5 border border-black/40"
                    style={{backgroundColor: d.oreColor}}
                  />
                  +1 {d.oreName}
                </span>
              )}
              <span className="inline-flex items-center gap-1 border border-[#1f4d1a] bg-[#46bd3b] px-2 py-0.5 text-[11px] font-bold text-[#fffef0] shadow">
                +{d.xp} XP
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Compact Bottom-Left Player XP & Loot Backpack Badge */}
      <div className="fixed bottom-4 left-4 z-30 flex flex-col items-start gap-2">
        {bagOpen && (
          <div className="mc-panel w-[240px] p-3.5 text-xs text-cocoa">
            <div className="flex items-center justify-between border-b border-milk-border pb-2">
              <span className="font-serif text-sm font-semibold">冒險背包</span>
              <button
                type="button"
                onClick={() => setBagOpen(false)}
                aria-label="關閉背包"
                className="p-0.5 text-cocoa-muted hover:text-cocoa"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-2 text-[11px] leading-[1.5] text-cocoa-muted">
              打怪：鑽石劍點擊｜挖礦：移到礦物換鑽石鎬並長按
            </p>

            <div className="mt-2.5 flex justify-between">
              <span className="text-cocoa-muted">等級 / 總經驗</span>
              <span className="tabular-nums font-medium">
                Lv.{level} · {stats.xp} XP
              </span>
            </div>
            <div className="mt-1 flex justify-between">
              <span className="text-cocoa-muted">擊殺怪物</span>
              <span className="tabular-nums font-medium">{stats.kills} 隻</span>
            </div>

            <div className="mc-divider mt-2.5 space-y-1.5 border-t pt-2.5">
              {ORE_LIST.map((ore) => (
                <div key={ore.kind} className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      className="inline-block h-3 w-3 border border-black/45"
                      style={{backgroundColor: ore.dotColor}}
                      aria-hidden="true"
                    />
                    {ore.dropName}
                  </span>
                  <span className="tabular-nums font-medium">
                    {stats.ores[ore.kind]}
                  </span>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                stopMining();
                setEnabled((prev) => !prev);
              }}
              className="mc-btn-secondary mt-3 flex min-h-[34px] w-full items-center justify-center gap-1.5 text-xs font-medium"
            >
              {enabled ? (
                <>
                  <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>暫時隱藏怪物與礦物</span>
                </>
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>顯示怪物與礦物</span>
                </>
              )}
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={() => setBagOpen((prev) => !prev)}
          aria-expanded={bagOpen}
          className="mc-panel flex items-center gap-2.5 px-3 py-2 text-xs text-cocoa transition-colors hover:border-milk-accent"
        >
          <Package className="h-4 w-4 text-milk-accent" aria-hidden="true" />
          <div className="flex flex-col items-start gap-0.5">
            <span className="tabular-nums font-semibold leading-none">
              Lv.{level} · {stats.kills} 殺 · {totalOres} 礦
            </span>
            <span className="block h-1.5 w-24 border border-[#1f3b1a] bg-[#262626]">
              <span
                className="block h-full bg-[#6dc447]"
                style={{width: `${xpInLevel}%`}}
              />
            </span>
          </div>
        </button>
      </div>
    </>
  );
}
