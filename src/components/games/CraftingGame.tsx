import {useMemo, useState} from 'react';
import {CraftSprite, type CraftItemType} from './PixelSprites';
import {
  playCraftSuccessSound,
  playErrorSound,
  playPlaceSound,
} from '../../utils/mcAudio';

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

interface CraftingGameProps {
  soundEnabled: boolean;
}

export function CraftingGame({soundEnabled}: CraftingGameProps) {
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
      '小提醒：只要相對位置正確，不一定要擺在固定角落！',
    ),
  );

  const recipe = RECIPES[recipeIndex];

  const isPatternValid = useMemo(
    () => normalizePattern(grid) === normalizePattern(recipe.hintGrid),
    [grid, recipe.hintGrid],
  );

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
    if (status === 'success') return;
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
    if (status === 'success') return;
    if (isPatternValid) {
      if (soundEnabled) playCraftSuccessSound();
      setStatus('success');
      setSolvedCount((prev) => prev + 1);
      setAdvice(
        `合成成功！你做出了「${recipe.name}」！任意符合相對位置的擺法都會算對，點「下一題」繼續挑戰吧！`,
      );
    } else {
      if (soundEnabled) playErrorSound();
      setStatus('wrong');
      setAdvice(buildAdvice(grid, recipe, '還沒合成出來。'));
    }
  };

  const handleNext = () => {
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

  return (
    <div className="mc-panel p-5 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-milk-border pb-5">
        <div>
          <h3 className="font-serif text-xl font-semibold text-cocoa">
            合成台試煉
          </h3>
          <p className="mt-1 text-sm text-cocoa-muted">
            只要相對位置正確就能合成，不用死背固定角落！
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="mc-slot px-3 py-2 text-center">
            <div className="text-[11px] text-cocoa-muted">題目</div>
            <div className="mt-0.5 font-serif text-base font-semibold tabular-nums text-cocoa">
              {recipeIndex + 1} / {RECIPES.length}
            </div>
          </div>
          <div className="mc-slot px-3 py-2 text-center">
            <div className="text-[11px] text-cocoa-muted">完成</div>
            <div className="mt-0.5 font-serif text-base font-semibold tabular-nums text-cocoa">
              {solvedCount}
            </div>
          </div>
        </div>
      </div>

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
                const hintItem = showHint && !cell ? recipe.hintGrid[idx] : null;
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

          <div className="flex flex-wrap gap-2.5">
            {status === 'success' ? (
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
                onClick={handleCheck}
                className="mc-btn min-h-[44px] flex-1 px-5 py-2.5 text-sm font-medium"
              >
                檢查合成
              </button>
            )}
            <button
              type="button"
              onClick={handleToggleHint}
              className="mc-btn-secondary min-h-[44px] px-4 py-2.5 text-sm font-medium"
            >
              {showHint ? '隱藏提示' : '顯示提示'}
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="mc-btn-secondary min-h-[44px] px-4 py-2.5 text-sm font-medium"
            >
              清空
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
  );
}
