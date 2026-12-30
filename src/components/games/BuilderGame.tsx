import {useState} from 'react';
import {BuilderBlockSprite, type BuilderBlockType} from './PixelSprites';
import {playBreakSound, playPlaceSound} from '../../utils/mcAudio';
import type {ThemeMode} from '../Navbar';

const COLS = 10;
const ROWS = 7;

const HOTBAR: {id: BuilderBlockType; label: string}[] = [
  {id: 'grass', label: '草方塊'},
  {id: 'dirt', label: '泥土'},
  {id: 'stone', label: '石頭'},
  {id: 'plank', label: '木板'},
  {id: 'log', label: '原木'},
  {id: 'glass', label: '玻璃'},
  {id: 'leaves', label: '樹葉'},
  {id: 'brick', label: '紅磚'},
  {id: 'lantern', label: '燈籠'},
  {id: 'air', label: '清除'},
];

function createStarterCottage(): BuilderBlockType[] {
  const g: BuilderBlockType[] = Array(COLS * ROWS).fill('air');
  const set = (r: number, c: number, b: BuilderBlockType) => {
    if (r >= 0 && r < ROWS && c >= 0 && c < COLS) g[r * COLS + c] = b;
  };
  // Ground row
  for (let c = 0; c < COLS; c++) set(6, c, 'grass');
  // Small cozy cottage
  set(5, 2, 'brick');
  set(5, 3, 'plank');
  set(5, 4, 'plank');
  set(5, 5, 'brick');
  set(4, 2, 'brick');
  set(4, 3, 'glass');
  set(4, 4, 'glass');
  set(4, 5, 'brick');
  set(3, 1, 'plank');
  set(3, 2, 'plank');
  set(3, 3, 'plank');
  set(3, 4, 'plank');
  set(3, 5, 'plank');
  set(3, 6, 'plank');
  set(2, 2, 'brick');
  set(2, 3, 'brick');
  set(2, 4, 'brick');
  set(2, 5, 'brick');
  set(5, 6, 'lantern');
  // Small tree on the right
  set(5, 8, 'log');
  set(4, 8, 'log');
  set(3, 7, 'leaves');
  set(3, 8, 'leaves');
  set(3, 9, 'leaves');
  set(2, 8, 'leaves');
  return g;
}

function createEmptyGrass(): BuilderBlockType[] {
  const g: BuilderBlockType[] = Array(COLS * ROWS).fill('air');
  for (let c = 0; c < COLS; c++) g[6 * COLS + c] = 'grass';
  return g;
}

interface BuilderGameProps {
  soundEnabled: boolean;
  themeMode: ThemeMode;
}

export function BuilderGame({soundEnabled, themeMode}: BuilderGameProps) {
  const [blocks, setBlocks] = useState<BuilderBlockType[]>(createStarterCottage);
  const [selected, setSelected] = useState<BuilderBlockType>('plank');
  const [isDrawing, setIsDrawing] = useState(false);

  const isNight = themeMode === 'night';

  const applyBlock = (idx: number) => {
    setBlocks((prev) => {
      if (prev[idx] === selected) return prev;
      const next = [...prev];
      next[idx] = selected;
      return next;
    });
    if (soundEnabled) {
      if (selected === 'air') {
        playBreakSound();
      } else {
        playPlaceSound();
      }
    }
  };

  return (
    <div
      className="mc-panel p-5 sm:p-8"
      onPointerUp={() => setIsDrawing(false)}
      onPointerLeave={() => setIsDrawing(false)}
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-milk-border pb-5">
        <div>
          <h3 className="font-serif text-xl font-semibold text-cocoa">
            方塊蓋屋
          </h3>
          <p className="mt-1 text-sm text-cocoa-muted">
            點擊或拖曳擺放方塊，天空也會跟著日夜主題一起切換！
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setBlocks(createStarterCottage())}
            className="mc-btn-secondary min-h-[40px] px-3.5 py-1.5 text-xs font-medium sm:text-sm"
          >
            小屋範例
          </button>
          <button
            type="button"
            onClick={() => setBlocks(createEmptyGrass())}
            className="mc-btn-secondary min-h-[40px] px-3.5 py-1.5 text-xs font-medium sm:text-sm"
          >
            清空畫布
          </button>
        </div>
      </div>

      {/* Sky-to-grass interactive canvas */}
      <div
        className={`mc-image-frame relative mt-6 select-none overflow-hidden ${
          isNight
            ? 'bg-gradient-to-b from-[#11152c] via-[#1c2447] to-[#283358]'
            : 'bg-gradient-to-b from-[#6ab0f2] via-[#8cc8fa] to-[#cbe8ff]'
        }`}
      >
        {/* Decorative sun / moon and clouds */}
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          {isNight ? (
            <>
              <div className="absolute right-[10%] top-[10%] h-8 w-8 bg-[#f4f2d8] shadow-[0_0_20px_rgba(244,242,216,0.6)]" />
              <div className="absolute left-[14%] top-[16%] h-1.5 w-1.5 bg-white/80" />
              <div className="absolute left-[38%] top-[12%] h-1.5 w-1.5 bg-white/75" />
              <div className="absolute left-[62%] top-[22%] h-1.5 w-1.5 bg-white/70" />
              <div className="absolute left-[26%] top-[30%] h-1 w-1 bg-white/60" />
              <div className="absolute right-[28%] top-[18%] h-1 w-1 bg-white/70" />
            </>
          ) : (
            <>
              <div className="absolute right-[10%] top-[10%] h-8 w-8 bg-[#ffe566] shadow-[0_0_18px_rgba(255,229,102,0.55)]" />
              <div className="absolute left-[10%] top-[14%] h-4 w-14 bg-white/80" />
              <div className="absolute left-[46%] top-[10%] h-4 w-16 bg-white/75" />
            </>
          )}
        </div>

        <div className="relative z-10 grid grid-cols-10">
          {blocks.map((block, idx) => (
            <button
              key={idx}
              type="button"
              onPointerDown={() => {
                setIsDrawing(true);
                applyBlock(idx);
              }}
              onPointerEnter={() => {
                if (isDrawing) applyBlock(idx);
              }}
              aria-label={`網格 ${idx + 1}，${
                block === 'air'
                  ? '空白'
                  : HOTBAR.find((h) => h.id === block)?.label ?? block
              }`}
              className={`relative aspect-square w-full border border-black/10 p-0 focus-visible:z-20 focus-visible:outline-2 focus-visible:outline-milk-accent ${
                block === 'lantern' && isNight
                  ? 'shadow-[0_0_18px_rgba(242,158,56,0.9)]'
                  : ''
              }`}
            >
              {block !== 'air' && <BuilderBlockSprite type={block} />}
            </button>
          ))}
        </div>
      </div>

      {/* Classic 10-slot hotbar */}
      <div className="mt-5 grid grid-cols-5 gap-2 sm:grid-cols-10">
        {HOTBAR.map((slot) => {
          const active = selected === slot.id;
          return (
            <button
              key={slot.id}
              type="button"
              onClick={() => setSelected(slot.id)}
              aria-pressed={active}
              className={`flex flex-col items-center gap-1 px-1.5 py-2 text-[11px] font-medium transition-colors duration-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-milk-accent ${
                active ? 'mc-btn' : 'mc-btn-secondary'
              }`}
            >
              <div className="flex h-6 w-6 items-center justify-center">
                {slot.id === 'air' ? (
                  <span className="font-serif text-sm leading-none">×</span>
                ) : (
                  <BuilderBlockSprite type={slot.id} />
                )}
              </div>
              <span className="truncate">{slot.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
