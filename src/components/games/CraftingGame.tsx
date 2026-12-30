import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  Cloud,
  CloudOff,
  Loader2,
  LogIn,
  Play,
  RotateCcw,
  Timer,
  Trash2,
  Trophy,
} from 'lucide-react';
import {CraftSprite, type CraftItemType} from './PixelSprites';
import type {WishSyncMode} from '../HeroWishSky';
import {
  MAX_LEADERBOARD_COUNT,
  MAX_NICKNAME_LENGTH,
  deleteCraftingScore,
  fetchMyCraftingScore,
  formatElapsedMs,
  getFriendlyLeaderboardError,
  sanitizeNickname,
  submitCraftingScore,
  subscribeCraftingLeaderboard,
  updateCraftingNickname,
  type CraftingScoreEntry,
} from '../../data/craftingLeaderboardService';
import {clampWishText} from '../../data/wishStars';
import {
  playCraftSuccessSound,
  playErrorSound,
  playPlaceSound,
} from '../../utils/mcAudio';

const LOCAL_PB_KEY = 'mc_crafting_pb_ms_v1';
const LOCAL_NICK_KEY = 'mc_crafting_nick_v1';

type Ingredient = Extract<
  CraftItemType,
  'plank' | 'stick' | 'cobble' | 'coal' | 'wool'
>;

interface Recipe {
  id: string;
  name: string;
  result: CraftItemType;
  clue: string;
  hintGrid: (Ingredient | null)[];
  shapeTip: string;
}

const INGREDIENTS: {id: Ingredient; label: string}[] = [
  {id: 'plank', label: '木板'},
  {id: 'stick', label: '木棒'},
  {id: 'cobble', label: '鵝卵石'},
  {id: 'coal', label: '煤炭'},
  {id: 'wool', label: '羊毛'},
];

const INGREDIENT_LABEL: Record<Ingredient, string> = {
  plank: '木板',
  stick: '木棒',
  cobble: '鵝卵石',
  coal: '煤炭',
  wool: '羊毛',
};

const RECIPES: Recipe[] = [
  {
    id: 'torch',
    name: '火把',
    result: 'torch',
    clue: '任意直行相鄰兩格：上面放煤炭、正下方放木棒即可（不限左中右或上下排）。',
    hintGrid: [null, 'coal', null, null, 'stick', null, null, null, null],
    shapeTip: '讓「煤炭」緊貼在「木棒」的正上方（同一條直行、中間不要隔開）。',
  },
  {
    id: 'crafting_table',
    name: '工作台',
    result: 'crafting_table',
    clue: '在工作台任意 2×2 的相鄰四格擺滿木板即可（四個角落都可以）。',
    hintGrid: ['plank', 'plank', null, 'plank', 'plank', null, null, null, null],
    shapeTip: '把 4 塊「木板」靠在一起排成 2×2 正方形，不要散開。',
  },
  {
    id: 'pickaxe',
    name: '木鎬',
    result: 'pickaxe',
    clue: '最上排鋪滿三塊木板，正中間往下放兩根木棒。',
    hintGrid: [
      'plank',
      'plank',
      'plank',
      null,
      'stick',
      null,
      null,
      'stick',
      null,
    ],
    shapeTip: '上排橫向 3 塊「木板」，接著正中間下方直排 2 根「木棒」。',
  },
  {
    id: 'sword',
    name: '木劍',
    result: 'sword',
    clue: '任意直行由上到下依序放兩塊木板與一根木棒即可（左、中、右行都可以）。',
    hintGrid: [null, 'plank', null, null, 'plank', null, null, 'stick', null],
    shapeTip: '三格要排在同一條直行，由上到下依序是「木板 → 木板 → 木棒」。',
  },
  {
    id: 'chest',
    name: '箱子',
    result: 'chest',
    clue: '用木板圍成一整圈外框，正中間那一格留空。',
    hintGrid: [
      'plank',
      'plank',
      'plank',
      'plank',
      null,
      'plank',
      'plank',
      'plank',
      'plank',
    ],
    shapeTip: '外圍 8 格放滿「木板」，記得把正中間那一格空出來。',
  },
  {
    id: 'furnace',
    name: '烤爐',
    result: 'furnace',
    clue: '用鵝卵石圍成一整圈外框，正中間那一格留空。',
    hintGrid: [
      'cobble',
      'cobble',
      'cobble',
      'cobble',
      null,
      'cobble',
      'cobble',
      'cobble',
      'cobble',
    ],
    shapeTip: '外圍 8 格放滿「鵝卵石」，記得把正中間那一格空出來。',
  },
  {
    id: 'bed',
    name: '床',
    result: 'bed',
    clue: '任意相鄰兩橫排：上排鋪滿三格羊毛，下排鋪滿三塊木板即可。',
    hintGrid: [
      null,
      null,
      null,
      'wool',
      'wool',
      'wool',
      'plank',
      'plank',
      'plank',
    ],
    shapeTip: '3 格「羊毛」排在同一橫排，3 塊「木板」緊貼在正下方那一橫排。',
  },
];

// 將 3x3 合成格裁切至最小外接矩形，讓只要「相對位置與形狀」正確的擺法都能通過
function normalizePattern(grid: (Ingredient | null)[]): string {
  let minR = 3;
  let maxR = -1;
  let minC = 3;
  let maxC = -1;

  for (let i = 0; i < 9; i++) {
    if (grid[i] !== null) {
      const r = Math.floor(i / 3);
      const c = i % 3;
      if (r < minR) minR = r;
      if (r > maxR) maxR = r;
      if (c < minC) minC = c;
      if (c > maxC) maxC = c;
    }
  }

  if (maxR < 0) return '';

  const rows: string[] = [];
  for (let r = minR; r <= maxR; r++) {
    const cols: string[] = [];
    for (let c = minC; c <= maxC; c++) {
      cols.push(grid[r * 3 + c] ?? '_');
    }
    rows.push(cols.join(','));
  }
  return rows.join('|');
}

function countIngredients(
  grid: (Ingredient | null)[],
): Partial<Record<Ingredient, number>> {
  const counts: Partial<Record<Ingredient, number>> = {};
  for (const item of grid) {
    if (!item) continue;
    counts[item] = (counts[item] ?? 0) + 1;
  }
  return counts;
}

function buildAdvice(
  grid: (Ingredient | null)[],
  recipe: Recipe,
  lastActionNote?: string,
): string {
  const patternMatch =
    normalizePattern(grid) === normalizePattern(recipe.hintGrid);
  if (patternMatch) {
    return `擺法完全正確！相對位置符合「${recipe.name}」配方，按下「檢查合成」或直接點右側成品就完成囉！`;
  }

  const placedCounts = countIngredients(grid);
  const targetCounts = countIngredients(recipe.hintGrid);
  const totalPlaced = grid.filter((x) => x !== null).length;

  const prefix = lastActionNote ? `${lastActionNote} ` : '';

  if (totalPlaced === 0) {
    const firstNeeded = Object.entries(targetCounts)[0] as
      | [Ingredient, number]
      | undefined;
    if (!firstNeeded) return `${prefix}可以開始擺放素材囉！`;
    return `${prefix}建議先選「${INGREDIENT_LABEL[firstNeeded[0]]}」放進格子開始（${recipe.shapeTip}）`;
  }

  const unwanted = (Object.keys(placedCounts) as Ingredient[]).filter(
    (ing) => !targetCounts[ing],
  );
  if (unwanted.length > 0) {
    const names = unwanted.map((ing) => `「${INGREDIENT_LABEL[ing]}」`).join('、');
    return `${prefix}提醒：${recipe.name}不需要 ${names}，再點一次該格（選同一種素材）就能拿掉，或直接按「清空」。`;
  }

  const extras: string[] = [];
  const missing: string[] = [];
  (Object.keys(targetCounts) as Ingredient[]).forEach((ing) => {
    const diff = (placedCounts[ing] ?? 0) - (targetCounts[ing] ?? 0);
    if (diff > 0) {
      extras.push(`「${INGREDIENT_LABEL[ing]}」多 ${diff} 個`);
    } else if (diff < 0) {
      missing.push(`「${INGREDIENT_LABEL[ing]}」少 ${Math.abs(diff)} 個`);
    }
  });

  if (extras.length > 0) {
    return `${prefix}數量有點多囉：${extras.join('、')}，點相同格子就能移除多餘素材。`;
  }

  if (missing.length > 0) {
    return `${prefix}方向很棒！目前還差 ${missing.join('、')}；記得 ${recipe.shapeTip}`;
  }

  return `${prefix}素材種類和數量都對了，再微調一下相對位置：${recipe.shapeTip}`;
}

function loadLocalNumber(key: string): number | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const n = Number(raw);
    return Number.isFinite(n) && n > 0 ? Math.round(n) : null;
  } catch {
    return null;
  }
}

function loadLocalString(key: string): string {
  if (typeof window === 'undefined') return '';
  try {
    return window.localStorage.getItem(key) ?? '';
  } catch {
    return '';
  }
}

function rankBadgeStyle(rank: number): string {
  if (rank === 1) return 'border-[#8f6a14] bg-[#ffd966] text-[#3d2b00]';
  if (rank === 2) return 'border-[#5f6b7a] bg-[#dbe3ed] text-[#1e2630]';
  if (rank === 3) return 'border-[#7c4928] bg-[#e8b68e] text-[#3b1f0e]';
  return 'border-milk-border bg-milk-soft text-cocoa-muted';
}

interface CraftingGameProps {
  soundEnabled: boolean;
  userUid: string | null;
  syncMode: WishSyncMode;
  authReady: boolean;
  authBusy: boolean;
  onSignIn: () => Promise<void>;
}

export function CraftingGame({
  soundEnabled,
  userUid,
  syncMode,
  authReady,
  authBusy,
  onSignIn,
}: CraftingGameProps) {
  const [recipeIndex, setRecipeIndex] = useState(0);
  const [grid, setGrid] = useState<(Ingredient | null)[]>(() =>
    Array(9).fill(null),
  );
  const [selectedTool, setSelectedTool] = useState<Ingredient>('coal');
  const [showHint, setShowHint] = useState(false);
  const [status, setStatus] = useState<'playing' | 'success' | 'wrong'>(
    'playing',
  );
  const [solvedCount, setSolvedCount] = useState(0);
  const [advice, setAdvice] = useState(() =>
    buildAdvice(
      Array(9).fill(null),
      RECIPES[0],
      '小提醒：放下第一個素材就會自動開始計時，完成全部 7 題即可上榜！',
    ),
  );

  // Speedrun timer state
  const [timerPhase, setTimerPhase] = useState<'idle' | 'running' | 'finished'>(
    'idle',
  );
  const [elapsedMs, setElapsedMs] = useState(0);
  const timerStartRef = useRef<number | null>(null);
  const [localBestMs, setLocalBestMs] = useState<number | null>(() =>
    loadLocalNumber(LOCAL_PB_KEY),
  );

  // Shared real-time leaderboard state
  const [leaderboard, setLeaderboard] = useState<CraftingScoreEntry[]>([]);
  const [leaderboardMode, setLeaderboardMode] = useState<
    'connecting' | 'cloud' | 'local' | 'error'
  >('connecting');
  const [myCloudScore, setMyCloudScore] = useState<CraftingScoreEntry | null>(
    null,
  );
  const [nickname, setNickname] = useState<string>(() =>
    loadLocalString(LOCAL_NICK_KEY),
  );
  const [scoreNotice, setScoreNotice] = useState<string | null>(null);
  const [scoreError, setScoreError] = useState<string | null>(null);
  const [savingScore, setSavingScore] = useState(false);

  const isCloud = syncMode === 'cloud' && leaderboardMode === 'cloud';

  // Persist nickname preference locally
  useEffect(() => {
    try {
      window.localStorage.setItem(LOCAL_NICK_KEY, nickname);
    } catch {
      // Ignore storage error safely
    }
  }, [nickname]);

  // Smooth timer tick while running (UI-only, never touches Firestore)
  useEffect(() => {
    if (timerPhase !== 'running') return;
    const id = window.setInterval(() => {
      if (timerStartRef.current !== null) {
        setElapsedMs(Date.now() - timerStartRef.current);
      }
    }, 100);
    return () => window.clearInterval(id);
  }, [timerPhase]);

  // Subscribe to real-time top 20 leaderboard when cloud is ready
  useEffect(() => {
    if (syncMode === 'connecting') {
      setLeaderboardMode('connecting');
      return;
    }
    if (syncMode === 'local' || syncMode === 'error') {
      setLeaderboardMode('local');
      return;
    }

    const unsubscribe = subscribeCraftingLeaderboard(
      userUid,
      (entries) => {
        setLeaderboard(entries);
        setLeaderboardMode('cloud');
        const mine = entries.find((e) => e.isMine);
        if (mine) {
          setMyCloudScore(mine);
          setNickname((cur) => (cur.trim().length > 0 ? cur : mine.nickname));
        } else if (!userUid) {
          setMyCloudScore(null);
        }
      },
      () => {
        setLeaderboardMode('error');
      },
    );

    return unsubscribe;
  }, [syncMode, userUid]);

  // One-time read of own PB when signed in (covers ranks beyond top 20)
  useEffect(() => {
    if (syncMode !== 'cloud' || !userUid) {
      if (!userUid) setMyCloudScore(null);
      return;
    }
    let active = true;
    void fetchMyCraftingScore(userUid)
      .then((entry) => {
        if (!active || !entry) return;
        setMyCloudScore(entry);
        setNickname((cur) => (cur.trim().length > 0 ? cur : entry.nickname));
      })
      .catch(() => {
        // Keep UI calm; errors surface on explicit write
      });
    return () => {
      active = false;
    };
  }, [syncMode, userUid]);

  const startTimerIfIdle = useCallback(() => {
    if (timerPhase === 'idle') {
      timerStartRef.current = Date.now();
      setElapsedMs(0);
      setTimerPhase('running');
    }
  }, [timerPhase]);

  const recipe = RECIPES[recipeIndex];

  const isPatternValid = useMemo(
    () => normalizePattern(grid) === normalizePattern(recipe.hintGrid),
    [grid, recipe.hintGrid],
  );

  const handleUploadScore = useCallback(
    async (finalMs: number) => {
      if (!userUid || syncMode !== 'cloud') return;
      setSavingScore(true);
      setScoreError(null);
      try {
        const res = await submitCraftingScore(userUid, nickname, finalMs);
        if (res.status === 'saved_new') {
          setScoreNotice(
            `已上傳成績 ${formatElapsedMs(res.bestTimeMs)} 到即時排行榜！`,
          );
          setMyCloudScore({
            id: myCloudScore?.id ?? 'self',
            nickname: sanitizeNickname(nickname),
            bestTimeMs: res.bestTimeMs,
            completedAt: Date.now(),
            isMine: true,
          });
        } else if (res.status === 'saved_pb') {
          setScoreNotice(
            `刷新個人最佳紀錄！新紀錄 ${formatElapsedMs(res.bestTimeMs)} 已即時更新排行榜。`,
          );
          setMyCloudScore((prev) =>
            prev
              ? {
                  ...prev,
                  nickname: sanitizeNickname(nickname),
                  bestTimeMs: res.bestTimeMs,
                }
              : prev,
          );
        } else if (res.status === 'not_faster') {
          setScoreNotice(
            `本次 ${formatElapsedMs(finalMs)}，目前最佳紀錄為 ${formatElapsedMs(res.bestTimeMs)}，再挑戰一次就能刷新！`,
          );
        } else if (res.status === 'too_fast') {
          setScoreError('完成時間低於 3 秒門檻，未上傳至排行榜。');
        }
      } catch (error) {
        setScoreError(getFriendlyLeaderboardError(error));
      } finally {
        setSavingScore(false);
      }
    },
    [userUid, syncMode, nickname, myCloudScore?.id],
  );

  const handleStartNewChallenge = (autoStart = true) => {
    const firstRecipe = RECIPES[0];
    const empty = Array<Ingredient | null>(9).fill(null);
    const firstNeeded = firstRecipe.hintGrid.find((x) => x !== null) ?? 'coal';

    setRecipeIndex(0);
    setGrid(empty);
    setSelectedTool(firstNeeded);
    setShowHint(false);
    setStatus('playing');
    setSolvedCount(0);
    setScoreNotice(null);
    setScoreError(null);

    if (autoStart) {
      timerStartRef.current = Date.now();
      setElapsedMs(0);
      setTimerPhase('running');
      setAdvice(
        buildAdvice(
          empty,
          firstRecipe,
          '計時開始！依序完成全部 7 題即可紀錄成績！',
        ),
      );
    } else {
      timerStartRef.current = null;
      setElapsedMs(0);
      setTimerPhase('idle');
      setAdvice(
        buildAdvice(
          empty,
          firstRecipe,
          '已重設為第 1 題，放下第一個素材就會自動開始計時！',
        ),
      );
    }
  };

  const handleSelectTool = (tool: Ingredient) => {
    setSelectedTool(tool);
    const needed = recipe.hintGrid.filter((x) => x === tool).length;
    if (needed > 0) {
      setAdvice(
        `已選「${INGREDIENT_LABEL[tool]}」：這題共需要 ${needed} 個。${
          grid.some((c) => c !== null)
            ? buildAdvice(grid, recipe)
            : `建議點進格子開始擺放（${recipe.shapeTip}）`
        }`,
      );
    } else {
      setAdvice(
        `已選「${INGREDIENT_LABEL[tool]}」，但「${recipe.name}」不需要這個素材喔！可以改選題目提到的材料。`,
      );
    }
  };

  const handleCellClick = (idx: number) => {
    if (status === 'success' || timerPhase === 'finished') return;
    startTimerIfIdle();

    const prevItem = grid[idx];
    const next = [...grid];
    let actionNote: string;

    if (prevItem === selectedTool) {
      next[idx] = null;
      actionNote = `已移除「${INGREDIENT_LABEL[selectedTool]}」。`;
    } else {
      next[idx] = selectedTool;
      actionNote = prevItem
        ? `已將「${INGREDIENT_LABEL[prevItem]}」換成「${INGREDIENT_LABEL[selectedTool]}」。`
        : `已放入「${INGREDIENT_LABEL[selectedTool]}」。`;
    }

    setGrid(next);
    setStatus('playing');
    setAdvice(buildAdvice(next, recipe, actionNote));
    if (soundEnabled) playPlaceSound();
  };

  const handleCheck = () => {
    if (status === 'success' || timerPhase === 'finished') return;
    if (isPatternValid) {
      if (soundEnabled) playCraftSuccessSound();
      const nextSolved = solvedCount + 1;
      setSolvedCount(nextSolved);
      setStatus('success');

      if (nextSolved >= RECIPES.length) {
        const finalMs =
          timerStartRef.current !== null
            ? Date.now() - timerStartRef.current
            : elapsedMs;
        timerStartRef.current = null;
        setElapsedMs(finalMs);
        setTimerPhase('finished');

        if (localBestMs === null || finalMs < localBestMs) {
          setLocalBestMs(finalMs);
          try {
            window.localStorage.setItem(LOCAL_PB_KEY, String(Math.round(finalMs)));
          } catch {
            // Ignore storage restriction
          }
        }

        setAdvice(
          `恭喜完成全部 ${RECIPES.length} 題！最終用時 ${formatElapsedMs(finalMs)}！`,
        );

        if (userUid && syncMode === 'cloud') {
          void handleUploadScore(finalMs);
        } else {
          setScoreNotice(
            `本次用時 ${formatElapsedMs(finalMs)}（已存本機紀錄；登入 Google 即可上傳至排行榜）。`,
          );
        }
      } else {
        setAdvice(
          `合成成功！你做出了「${recipe.name}」！任意符合相對位置的擺法都會算對，點「下一題」繼續衝刺！`,
        );
      }
    } else {
      if (soundEnabled) playErrorSound();
      setStatus('wrong');
      setAdvice(buildAdvice(grid, recipe, '還沒合成出來。'));
    }
  };

  const handleNext = () => {
    if (timerPhase === 'finished') {
      handleStartNewChallenge(true);
      return;
    }
    const nextIdx = (recipeIndex + 1) % RECIPES.length;
    const nextRecipe = RECIPES[nextIdx];
    const empty = Array<Ingredient | null>(9).fill(null);
    const firstNeeded = nextRecipe.hintGrid.find((x) => x !== null) ?? 'plank';

    setRecipeIndex(nextIdx);
    setGrid(empty);
    setSelectedTool(firstNeeded);
    setShowHint(false);
    setStatus('playing');
    setAdvice(
      buildAdvice(
        empty,
        nextRecipe,
        `進入下一題「${nextRecipe.name}」！已幫你切換成「${INGREDIENT_LABEL[firstNeeded]}」。`,
      ),
    );
  };

  const handleToggleHint = () => {
    setShowHint((prev) => {
      const nextShow = !prev;
      setAdvice(
        nextShow
          ? `已開啟透明參考位置（其實整組平移到其他格也算對喔！）。${recipe.shapeTip}`
          : `已隱藏提示，你可以照著自己的方式擺看看！${buildAdvice(grid, recipe)}`,
      );
      return nextShow;
    });
  };

  const handleClear = () => {
    const empty = Array<Ingredient | null>(9).fill(null);
    setGrid(empty);
    setStatus('playing');
    setAdvice(buildAdvice(empty, recipe, '工作台已清空，重新來試一次！'));
  };

  const handleUpdateNick = async () => {
    if (!userUid || !myCloudScore) return;
    setSavingScore(true);
    setScoreError(null);
    try {
      const ok = await updateCraftingNickname(userUid, nickname);
      if (ok) {
        const clean = sanitizeNickname(nickname);
        setNickname(clean);
        setScoreNotice(`已將排行榜暱稱更新為「${clean}」。`);
      }
    } catch (error) {
      setScoreError(getFriendlyLeaderboardError(error));
    } finally {
      setSavingScore(false);
    }
  };

  const handleDeleteScore = async () => {
    if (!userUid) return;
    setSavingScore(true);
    setScoreError(null);
    try {
      await deleteCraftingScore(userUid);
      setMyCloudScore(null);
      setScoreNotice('已移除你的排行榜成績。');
    } catch (error) {
      setScoreError(getFriendlyLeaderboardError(error));
    } finally {
      setSavingScore(false);
    }
  };

  const myPersonalBest = myCloudScore?.bestTimeMs ?? localBestMs;

  return (
    <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-12">
      {/* Left: Crafting Trial game panel */}
      <div className="mc-panel p-5 sm:p-7 xl:col-span-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-milk-border pb-5">
          <div>
            <h3 className="font-serif text-xl font-semibold text-cocoa">
              合成台試煉
            </h3>
            <p className="mt-1 text-sm text-cocoa-muted">
              完成全部 {RECIPES.length} 題紀錄用時，只要相對位置正確就能合成！
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="mc-slot min-w-[96px] px-3 py-2 text-center">
              <div className="inline-flex items-center gap-1 text-[11px] text-cocoa-muted">
                <Timer className="h-3 w-3" aria-hidden="true" />
                <span>計時</span>
              </div>
              <div
                className={`mt-0.5 font-serif text-base font-semibold tabular-nums ${
                  timerPhase === 'finished' ? 'text-milk-accent' : 'text-cocoa'
                }`}
              >
                {formatElapsedMs(elapsedMs)}
              </div>
            </div>
            <div className="mc-slot px-3 py-2 text-center">
              <div className="text-[11px] text-cocoa-muted">題目</div>
              <div className="mt-0.5 font-serif text-base font-semibold tabular-nums text-cocoa">
                {recipeIndex + 1} / {RECIPES.length}
              </div>
            </div>
            <div className="mc-slot px-3 py-2 text-center">
              <div className="text-[11px] text-cocoa-muted">完成</div>
              <div className="mt-0.5 font-serif text-base font-semibold tabular-nums text-cocoa">
                {solvedCount} / {RECIPES.length}
              </div>
            </div>
          </div>
        </div>

        {/* Speedrun completion banner */}
        {timerPhase === 'finished' && (
          <div
            role="status"
            aria-live="polite"
            className="mc-slot mt-5 flex flex-wrap items-center justify-between gap-3 border-2 border-milk-accent px-4 py-3.5"
          >
            <div>
              <p className="font-serif text-base font-semibold text-cocoa">
                試煉完成！總用時 {formatElapsedMs(elapsedMs)}
              </p>
              {scoreNotice && (
                <p className="mt-1 text-xs text-cocoa-muted">{scoreNotice}</p>
              )}
              {scoreError && (
                <p className="mt-1 text-xs text-[#b82520] dark:text-[#ff8a80]">
                  {scoreError}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => handleStartNewChallenge(true)}
              className="mc-btn inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap px-4 py-2 text-xs font-medium"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>再挑戰一次</span>
            </button>
          </div>
        )}

        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left: Target clue + 3x3 crafting grid */}
          <div className="lg:col-span-7">
            <div className="mc-slot mb-5 flex items-center gap-4 px-4 py-3">
              <div className="mc-image-frame h-12 w-12 shrink-0 bg-milk-surface p-1.5">
                <CraftSprite type={recipe.result} />
              </div>
              <div>
                <p className="font-serif text-lg font-medium text-cocoa">
                  目標：{recipe.name}
                </p>
                <p className="mt-0.5 text-sm text-cocoa-muted">{recipe.clue}</p>
              </div>
            </div>

            <div className="flex flex-col items-center justify-center gap-6 sm:flex-row">
              <div className="grid grid-cols-3 gap-2">
                {grid.map((cell, idx) => {
                  const hintItem =
                    showHint && !cell ? recipe.hintGrid[idx] : null;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleCellClick(idx)}
                      aria-label={`合成格 ${idx + 1}${cell ? `，已放 ${INGREDIENT_LABEL[cell]}` : ''}`}
                      className="mc-slot relative flex h-16 w-16 items-center justify-center p-2 transition-transform duration-100 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-milk-accent sm:h-[72px] sm:w-[72px]"
                    >
                      {cell && <CraftSprite type={cell} />}
                      {hintItem && (
                        <div className="h-full w-full opacity-30">
                          <CraftSprite type={hintItem} />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-4 sm:flex-col">
                <span
                  className="font-serif text-xl text-cocoa-muted"
                  aria-hidden="true"
                >
                  {status === 'success' || isPatternValid ? '✓' : '→'}
                </span>
                <button
                  type="button"
                  onClick={handleCheck}
                  disabled={!isPatternValid && status !== 'success'}
                  aria-label={
                    isPatternValid
                      ? `取出合成成品：${recipe.name}`
                      : '尚未符合配方'
                  }
                  className={`mc-slot flex h-20 w-20 items-center justify-center p-3 transition-transform duration-100 ${
                    isPatternValid || status === 'success'
                      ? 'cursor-pointer ring-2 ring-milk-accent hover:scale-105'
                      : 'cursor-default'
                  }`}
                >
                  {isPatternValid || status === 'success' ? (
                    <CraftSprite type={recipe.result} />
                  ) : (
                    <span className="text-xs text-cocoa-muted">成品</span>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Right: Ingredient palette + actions */}
          <div className="flex flex-col justify-between gap-6 lg:col-span-5">
            <div>
              <p className="mb-3 text-sm font-medium text-cocoa-muted">
                選擇素材（再點相同格可移除）
              </p>
              <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-5 lg:grid-cols-3">
                {INGREDIENTS.map((item) => {
                  const active = selectedTool === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectTool(item.id)}
                      aria-pressed={active}
                      className={`flex flex-col items-center gap-1.5 px-2 py-2.5 text-xs font-medium transition-colors duration-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-milk-accent ${
                        active ? 'mc-btn' : 'mc-btn-secondary'
                      }`}
                    >
                      <div className="h-7 w-7">
                        <CraftSprite type={item.id} />
                      </div>
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              <div className="flex flex-wrap gap-2">
                {status === 'success' && timerPhase !== 'finished' ? (
                  <button
                    type="button"
                    onClick={handleNext}
                    className="mc-btn min-h-[44px] flex-1 px-5 py-2.5 text-sm font-medium"
                  >
                    下一題
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={
                      timerPhase === 'finished'
                        ? () => handleStartNewChallenge(true)
                        : handleCheck
                    }
                    className="mc-btn min-h-[44px] flex-1 px-5 py-2.5 text-sm font-medium"
                  >
                    {timerPhase === 'finished' ? '再挑戰一次' : '檢查合成'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleToggleHint}
                  className="mc-btn-secondary min-h-[44px] px-3.5 py-2.5 text-sm font-medium"
                >
                  {showHint ? '隱藏提示' : '提示'}
                </button>
                <button
                  type="button"
                  onClick={handleClear}
                  className="mc-btn-secondary min-h-[44px] px-3.5 py-2.5 text-sm font-medium"
                >
                  清空
                </button>
              </div>

              <button
                type="button"
                onClick={() => handleStartNewChallenge(true)}
                className="mc-btn-secondary inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 px-4 py-2 text-xs font-medium"
              >
                {timerPhase === 'idle' ? (
                  <>
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>開始計時挑戰（從第 1 題重來）</span>
                  </>
                ) : (
                  <>
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>重新計時挑戰</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Live advice bar updated after every single action */}
        <div
          className="mc-slot mt-6 px-4 py-3 text-sm leading-[1.7] text-cocoa"
          aria-live="polite"
        >
          <span className="mr-2 font-medium text-cocoa-muted">小建議：</span>
          <span>{advice}</span>
        </div>
      </div>

      {/* Right: Real-time Shared Leaderboard Sidebar */}
      <aside
        aria-label="合成台試煉即時排行榜"
        className="mc-panel flex flex-col gap-4 p-5 xl:col-span-4"
      >
        <div className="flex items-start justify-between gap-2 border-b border-milk-border pb-3.5">
          <div>
            <h4 className="inline-flex items-center gap-2 font-serif text-lg font-semibold text-cocoa">
              <Trophy className="h-5 w-5 text-milk-accent" aria-hidden="true" />
              <span>速度排行榜</span>
            </h4>
            <p className="mt-1 text-xs text-cocoa-muted">
              全 7 題完成用時 · 即時更新前 {MAX_LEADERBOARD_COUNT} 名
            </p>
          </div>
          <span className="mt-1 inline-flex shrink-0 items-center gap-1 text-[11px] text-cocoa-muted">
            {isCloud && (
              <>
                <Cloud className="h-3.5 w-3.5 text-milk-accent" aria-hidden="true" />
                <span>即時</span>
              </>
            )}
            {leaderboardMode === 'connecting' && (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                <span>連線中</span>
              </>
            )}
            {(leaderboardMode === 'local' || leaderboardMode === 'error') && (
              <>
                <CloudOff className="h-3.5 w-3.5" aria-hidden="true" />
                <span>本機</span>
              </>
            )}
          </span>
        </div>

        {/* Personal best summary */}
        <div className="mc-slot flex items-center justify-between px-3.5 py-2.5 text-xs">
          <span className="text-cocoa-muted">我的最佳紀錄</span>
          <span className="font-serif text-sm font-semibold tabular-nums text-cocoa">
            {myPersonalBest !== null ? formatElapsedMs(myPersonalBest) : '尚未完成'}
          </span>
        </div>

        {/* Account & nickname control */}
        {syncMode === 'cloud' && !userUid && (
          <div className="mc-slot space-y-2.5 px-3.5 py-3 text-xs">
            <p className="leading-[1.6] text-cocoa-muted">
              登入 Google 帳號後，完成 7 題會自動上傳最佳成績並即時上榜競賽。
            </p>
            <button
              type="button"
              disabled={authBusy || !authReady}
              onClick={() => void onSignIn()}
              className="mc-btn inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 text-xs font-medium disabled:opacity-55"
            >
              {authBusy ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>用 Google 登入參賽</span>
            </button>
          </div>
        )}

        {syncMode === 'cloud' && userUid && (
          <div className="mc-slot space-y-2 px-3.5 py-3 text-xs">
            <label
              htmlFor="crafting-nickname-input"
              className="block font-medium text-cocoa"
            >
              排行榜暱稱（不公開 Email，最多 {MAX_NICKNAME_LENGTH} 字）
            </label>
            <div className="flex gap-2">
              <input
                id="crafting-nickname-input"
                type="text"
                value={nickname}
                onChange={(e) =>
                  setNickname(clampWishText(e.target.value, MAX_NICKNAME_LENGTH))
                }
                placeholder="例如：冒險家"
                className="mc-slot min-h-[36px] min-w-0 flex-1 bg-milk-surface px-2.5 py-1 text-xs text-cocoa"
              />
              {myCloudScore && (
                <button
                  type="button"
                  disabled={savingScore}
                  onClick={() => void handleUpdateNick()}
                  className="mc-btn-secondary min-h-[36px] shrink-0 px-2.5 py-1 text-xs font-medium disabled:opacity-55"
                >
                  更新
                </button>
              )}
            </div>
            {myCloudScore && (
              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={savingScore}
                  onClick={() => void handleDeleteScore()}
                  className="inline-flex items-center gap-1 text-[11px] text-[#b82520] hover:underline disabled:opacity-55 dark:text-[#ff8a80]"
                >
                  <Trash2 className="h-3 w-3" aria-hidden="true" />
                  <span>移除我的成績</span>
                </button>
              </div>
            )}
          </div>
        )}

        {(leaderboardMode === 'local' || leaderboardMode === 'error') && (
          <p className="mc-slot px-3.5 py-2.5 text-xs leading-[1.6] text-cocoa-muted">
            目前雲端未連線，排行榜暫時無法同步；完成成績仍會先記錄在這台裝置上。
          </p>
        )}

        {scoreNotice && timerPhase !== 'finished' && (
          <p className="text-xs leading-[1.6] text-milk-accent">{scoreNotice}</p>
        )}
        {scoreError && timerPhase !== 'finished' && (
          <p className="text-xs leading-[1.6] text-[#b82520] dark:text-[#ff8a80]">
            {scoreError}
          </p>
        )}

        {/* Leaderboard list */}
        <div className="max-h-[360px] overflow-y-auto pr-0.5">
          {leaderboardMode === 'connecting' && (
            <p className="py-6 text-center text-xs text-cocoa-muted">
              正在讀取即時排行榜…
            </p>
          )}
          {isCloud && leaderboard.length === 0 && (
            <p className="mc-slot px-3.5 py-6 text-center text-xs leading-[1.6] text-cocoa-muted">
              目前還沒有人上榜！快來搶下第一個第 1 名吧！
            </p>
          )}
          {isCloud && leaderboard.length > 0 && (
            <ol className="space-y-2">
              {leaderboard.map((entry, idx) => {
                const rank = idx + 1;
                return (
                  <li
                    key={entry.id}
                    className={`mc-slot flex items-center justify-between gap-2 px-3 py-2 text-xs ${
                      entry.isMine ? 'ring-2 ring-milk-accent' : ''
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <span
                        className={`inline-flex h-6 w-6 shrink-0 items-center justify-center border text-[11px] font-bold tabular-nums ${rankBadgeStyle(
                          rank,
                        )}`}
                      >
                        {rank}
                      </span>
                      <span className="truncate font-medium text-cocoa">
                        {entry.nickname}
                      </span>
                      {entry.isMine && (
                        <span className="shrink-0 text-[10px] font-semibold text-milk-accent">
                          我
                        </span>
                      )}
                    </div>
                    <span className="shrink-0 font-serif text-sm font-semibold tabular-nums text-cocoa">
                      {formatElapsedMs(entry.bestTimeMs)}
                    </span>
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      </aside>
    </div>
  );
}
