import {useEffect, useRef, useState} from 'react';
import {Check, Flame, Music, RotateCcw, Sparkles} from 'lucide-react';
import {
  playCraftSuccessSound,
  playPlaceSound,
  playTangyuanPopSound,
} from '../utils/mcAudio';

/* 12/23: 暖心熱可可 */
export function HotCocoaGift() {
  const [marshmallows, setMarshmallows] = useState(0);
  const [hasCinnamon, setHasCinnamon] = useState(false);
  const [stirred, setStirred] = useState(false);

  const warmth = Math.min(100, 25 + marshmallows * 12 + (hasCinnamon ? 15 : 0) + (stirred ? 12 : 0));

  const handleAddMallow = () => {
    if (marshmallows >= 4) return;
    playTangyuanPopSound();
    setMarshmallows((n) => n + 1);
  };

  const handleStir = () => {
    playCraftSuccessSound();
    setStirred(true);
  };

  return (
    <div className="flex flex-col items-center text-center">
      <div className="mc-slot relative flex h-44 w-full max-w-[300px] items-end justify-center overflow-hidden pb-5">
        <svg viewBox="0 0 180 140" aria-hidden="true" className="h-36 w-44">
          {/* Rising steam */}
          <g stroke="#d9cfc1" strokeWidth="4" strokeLinecap="round" fill="none" opacity={stirred ? 0.9 : 0.55}>
            <path d="M62 42 Q56 26 66 14" />
            <path d="M90 38 Q98 22 86 10" />
            <path d="M118 42 Q112 28 122 16" />
          </g>
          {/* Mug handle */}
          <rect x="128" y="64" width="22" height="40" rx="6" fill="none" stroke="#c94038" strokeWidth="10" />
          {/* Mug body */}
          <rect x="44" y="50" width="88" height="72" fill="#c94038" stroke="#4a1714" strokeWidth="3.5" />
          <rect x="48" y="54" width="80" height="8" fill="#e06058" />
          {/* Pixel snow stripe */}
          <rect x="48" y="84" width="80" height="10" fill="#fff5e6" opacity="0.9" />
          {/* Hot cocoa rim & liquid */}
          <rect x="44" y="46" width="88" height="12" fill="#5c361e" stroke="#361f10" strokeWidth="3" />
          {/* Marshmallows floating on top */}
          {[0, 1, 2, 3].map((idx) =>
            idx < marshmallows ? (
              <rect
                key={idx}
                x={54 + idx * 17}
                y={idx % 2 === 0 ? 40 : 42}
                width="13"
                height="10"
                fill="#fffaf2"
                stroke="#bfa98c"
                strokeWidth="1.5"
              />
            ) : null,
          )}
          {/* Cinnamon speckles */}
          {hasCinnamon && (
            <g fill="#a6632d">
              <rect x="60" y="49" width="4" height="3" />
              <rect x="78" y="51" width="4" height="3" />
              <rect x="96" y="49" width="4" height="3" />
              <rect x="114" y="51" width="4" height="3" />
            </g>
          )}
        </svg>
      </div>

      <div className="mt-4 w-full max-w-[300px]">
        <div className="mb-1 flex justify-between text-xs text-cocoa-muted">
          <span>暖心指數</span>
          <span className="tabular-nums font-medium text-cocoa">{warmth}%</span>
        </div>
        <div className="mc-slot h-3.5 w-full overflow-hidden p-0.5">
          <div
            className="h-full bg-[#e5a93c] transition-all duration-200"
            style={{width: `${warmth}%`}}
          />
        </div>
      </div>

      <div className="mt-5 flex flex-wrap justify-center gap-2.5">
        <button
          type="button"
          onClick={handleAddMallow}
          disabled={marshmallows >= 4}
          className="mc-btn-secondary min-h-[42px] px-4 py-2 text-xs font-medium disabled:opacity-55"
        >
          加棉花糖（{marshmallows}/4）
        </button>
        <button
          type="button"
          onClick={() => {
            playPlaceSound();
            setHasCinnamon(true);
          }}
          disabled={hasCinnamon}
          className="mc-btn-secondary min-h-[42px] px-4 py-2 text-xs font-medium disabled:opacity-55"
        >
          {hasCinnamon ? '已灑肉桂粉' : '灑肉桂粉'}
        </button>
        <button
          type="button"
          onClick={handleStir}
          className="mc-btn min-h-[42px] px-4 py-2 text-xs font-medium"
        >
          {stirred ? '暖呼呼完成！' : '攪拌暖一暖'}
        </button>
      </div>
    </div>
  );
}

/* 12/24: 點亮聖誕樹 */
const TREE_LIGHTS = [
  {id: 0, x: 50, y: 12, color: '#ffe066', label: '頂端星星'},
  {id: 1, x: 42, y: 36, color: '#ff6b6b', label: '紅燈泡'},
  {id: 2, x: 59, y: 40, color: '#7dd3fc', label: '藍燈泡'},
  {id: 3, x: 35, y: 58, color: '#ffd166', label: '金燈泡'},
  {id: 4, x: 52, y: 60, color: '#f7a8c4', label: '粉燈泡'},
  {id: 5, x: 67, y: 62, color: '#8ce99a', label: '綠燈泡'},
];

export function XmasTreeGift() {
  const [litIds, setLitIds] = useState<number[]>([]);
  const allLit = litIds.length === TREE_LIGHTS.length;

  const toggleLight = (id: number) => {
    setLitIds((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      if (next.length === TREE_LIGHTS.length) playCraftSuccessSound();
      else playPlaceSound();
      return next;
    });
  };

  return (
    <div className="flex flex-col items-center text-center">
      <p className="text-sm text-cocoa-muted" aria-live="polite">
        {allLit
          ? '聖誕樹全部亮起來啦！平安夜快樂！'
          : `已點亮 ${litIds.length} / ${TREE_LIGHTS.length} 盞燈飾`}
      </p>

      <div className="relative mt-4 h-[230px] w-full max-w-[280px] border-2 border-[#2a3154] bg-gradient-to-b from-[#131b3a] to-[#23325e]">
        <svg viewBox="0 0 180 180" aria-hidden="true" className="h-full w-full">
          {/* Snowy ground */}
          <rect x="0" y="156" width="180" height="24" fill="#edf6ff" />
          {/* Trunk */}
          <rect x="78" y="132" width="24" height="26" fill="#6b4426" stroke="#2e1c0e" strokeWidth="2.5" />
          {/* Stepped Minecraft spruce tiers */}
          <rect x="34" y="108" width="112" height="28" fill="#2f7d32" stroke="#1b4d1e" strokeWidth="2.5" />
          <rect x="46" y="82" width="88" height="28" fill="#388e3c" stroke="#1b4d1e" strokeWidth="2.5" />
          <rect x="58" y="56" width="64" height="28" fill="#43a047" stroke="#1b4d1e" strokeWidth="2.5" />
          <rect x="72" y="34" width="36" height="24" fill="#4caf50" stroke="#1b4d1e" strokeWidth="2.5" />
        </svg>

        {TREE_LIGHTS.map((light) => {
          const isLit = litIds.includes(light.id);
          return (
            <button
              key={light.id}
              type="button"
              onClick={() => toggleLight(light.id)}
              aria-label={isLit ? `${light.label}已點亮` : `點亮${light.label}`}
              style={{
                left: `${light.x}%`,
                top: `${light.y}%`,
                backgroundColor: isLit ? light.color : '#4b5563',
                boxShadow: isLit ? `0 0 14px 4px ${light.color}` : 'none',
              }}
              className="absolute flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center border-2 border-[#1f2937] transition-transform hover:scale-115 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            />
          );
        })}
      </div>

      {!allLit && (
        <button
          type="button"
          onClick={() => {
            setLitIds(TREE_LIGHTS.map((l) => l.id));
            playCraftSuccessSound();
          }}
          className="mc-btn mt-4 min-h-[40px] px-5 py-1.5 text-xs font-medium"
        >
          一鍵全點亮
        </button>
      )}
    </div>
  );
}

/* 12/25: 聖誕尋寶箱 */
const CHEST_LOOT = [
  {name: '附魔金蘋果', note: '新的一年防禦與元氣雙滿格！', color: '#ffd94a'},
  {name: '閃亮綠寶石', note: '和夥伴交流聊天的好運直線上升。', color: '#4cc95d'},
  {name: '聖誕薑餅人', note: '甜滋滋補充能量，記得對自己好一點。', color: '#c9884f'},
  {name: '雪狐絨毛娃娃', note: '陪伴你熬過每個早八與冷冷的冬天。', color: '#edf2f7'},
  {name: '鑽石星星', note: '靈感大爆發！適合開始一個新小專案。', color: '#4fd1e8'},
];

export function TreasureChestGift() {
  const [loot, setLoot] = useState<(typeof CHEST_LOOT)[number] | null>(null);

  const openChest = () => {
    playCraftSuccessSound();
    const pick = CHEST_LOOT[Math.floor(Math.random() * CHEST_LOOT.length)];
    setLoot(pick);
  };

  return (
    <div className="flex flex-col items-center text-center">
      <button
        type="button"
        onClick={openChest}
        aria-label={loot ? '再抽一次聖誕寶箱' : '打開聖誕木頭寶箱'}
        className="mt-2 cursor-pointer bg-transparent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-milk-accent"
      >
        <svg viewBox="0 0 120 100" aria-hidden="true" className="h-32 w-36">
          {/* Open lid when loot revealed */}
          <g
            style={
              loot
                ? {transform: 'translate(-12px, -22px) rotate(-18deg)', transformOrigin: '20px 44px'}
                : undefined
            }
          >
            <rect x="18" y="20" width="84" height="28" fill="#a86f34" stroke="#3b2410" strokeWidth="4" />
            <rect x="53" y="34" width="14" height="16" fill="#d9d9d9" stroke="#3b2410" strokeWidth="3" />
          </g>
          {/* Chest base */}
          <rect x="18" y="46" width="84" height="44" fill="#8f5b28" stroke="#3b2410" strokeWidth="4" />
          <rect x="22" y="50" width="76" height="8" fill="#a86f34" />
          {loot && (
            <rect
              x="46"
              y="26"
              width="28"
              height="22"
              fill={loot.color}
              stroke="#2b2114"
              strokeWidth="3"
            />
          )}
        </svg>
      </button>

      {loot ? (
        <div className="mc-slot mt-3 w-full max-w-[340px] p-4">
          <p className="inline-flex items-center gap-1.5 font-serif text-lg font-bold text-cocoa">
            <Sparkles className="h-4 w-4 text-milk-accent" aria-hidden="true" />
            <span>獲得：{loot.name}</span>
          </p>
          <p className="mt-1.5 text-sm text-cocoa-muted">{loot.note}</p>
        </div>
      ) : (
        <p className="mt-2 text-sm text-cocoa-muted">
          點擊寶箱看看今天藏了什麼聖誕小寶物！
        </p>
      )}

      <button
        type="button"
        onClick={openChest}
        className="mc-btn mt-5 min-h-[42px] px-6 py-2 text-sm font-medium"
      >
        {loot ? '再抽一次' : '打開寶箱'}
      </button>
    </div>
  );
}

/* 12/26: 方塊音樂盒 */
const NOTE_KEYS = [
  {label: 'Do', freq: 523.25, color: '#ef5b50'},
  {label: 'Re', freq: 587.33, color: '#f29c38'},
  {label: 'Mi', freq: 659.25, color: '#f5d042'},
  {label: 'Sol', freq: 783.99, color: '#58b84c'},
  {label: 'La', freq: 880.0, color: '#47a7e0'},
];

function playSingleNote(freq: number) {
  if (typeof window === 'undefined') return;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as {webkitAudioContext?: typeof AudioContext})
      .webkitAudioContext;
  if (!AudioCtx) return;
  const ctx = new AudioCtx();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq, ctx.currentTime);
  gain.gain.setValueAtTime(0.11, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 0.38);
  window.setTimeout(() => void ctx.close().catch(() => {}), 500);
}

export function NoteBlockGift() {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const timerRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      timerRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const hitKey = (idx: number) => {
    playSingleNote(NOTE_KEYS[idx].freq);
    setActiveIdx(idx);
    window.setTimeout(() => setActiveIdx((cur) => (cur === idx ? null : cur)), 200);
  };

  const playMelody = () => {
    timerRef.current.forEach((id) => window.clearTimeout(id));
    const seq = [0, 1, 2, 3, 2, 3, 4];
    timerRef.current = seq.map((keyIdx, step) =>
      window.setTimeout(() => hitKey(keyIdx), step * 240),
    );
  };

  return (
    <div className="flex flex-col items-center text-center">
      <div className="grid w-full max-w-[360px] grid-cols-5 gap-2">
        {NOTE_KEYS.map((note, idx) => (
          <button
            key={note.label}
            type="button"
            onClick={() => hitKey(idx)}
            style={{backgroundColor: note.color}}
            className={`flex h-24 cursor-pointer flex-col items-center justify-center border-2 border-[#2b2118] text-sm font-bold text-[#1f160d] shadow-[2px_3px_0_rgba(0,0,0,0.28)] transition-transform ${
              activeIdx === idx ? 'translate-y-1 scale-95' : 'hover:-translate-y-0.5'
            }`}
          >
            <Music className="mb-1 h-4 w-4" aria-hidden="true" />
            <span>{note.label}</span>
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={playMelody}
        className="mc-btn mt-5 min-h-[42px] px-6 py-2 text-sm font-medium"
      >
        播放新年小旋律
      </button>
    </div>
  );
}

/* 12/27: 暖手營火 */
export function CampfireGift() {
  const [logs, setLogs] = useState(1);
  const [roasted, setRoasted] = useState(false);

  const warmth = Math.min(100, logs * 25 + (roasted ? 25 : 0));

  return (
    <div className="flex flex-col items-center text-center">
      <div className="mc-slot flex h-40 w-full max-w-[300px] items-end justify-center pb-4">
        <svg viewBox="0 0 140 120" aria-hidden="true" className="h-32 w-36">
          {/* Crossed voxel logs */}
          <rect x="26" y="88" width="88" height="14" fill="#6b4426" stroke="#2e1c0e" strokeWidth="2.5" />
          <rect x="34" y="78" width="72" height="12" fill="#825330" stroke="#2e1c0e" strokeWidth="2.5" />
          {/* Flame layers grow with logs */}
          <rect
            x={70 - (14 + logs * 4)}
            y={82 - (24 + logs * 9)}
            width={(14 + logs * 4) * 2}
            height={24 + logs * 9}
            fill="#ef6c00"
          />
          <rect
            x={70 - (9 + logs * 2.5)}
            y={82 - (16 + logs * 6)}
            width={(9 + logs * 2.5) * 2}
            height={16 + logs * 6}
            fill="#ffca28"
          />
          <rect x="64" y="64" width="12" height="18" fill="#fff59d" />
          {/* Marshmallow stick */}
          {roasted && (
            <g>
              <line x1="94" y1="62" x2="128" y2="30" stroke="#5c3a1e" strokeWidth="4" />
              <rect x="86" y="54" width="14" height="14" fill="#f5d9a4" stroke="#99672a" strokeWidth="2" />
            </g>
          )}
        </svg>
      </div>

      <p className="mt-3 text-sm text-cocoa-muted" aria-live="polite">
        營火溫暖度 <strong className="tabular-nums text-cocoa">{warmth}%</strong>
        {warmth >= 100 ? ' — 暖洋洋的，好好喘口氣吧！' : ''}
      </p>

      <div className="mt-4 flex flex-wrap justify-center gap-2.5">
        <button
          type="button"
          onClick={() => {
            playPlaceSound();
            setLogs((n) => Math.min(3, n + 1));
          }}
          disabled={logs >= 3}
          className="mc-btn-secondary inline-flex min-h-[42px] items-center gap-1.5 px-4 py-2 text-xs font-medium disabled:opacity-55"
        >
          <Flame className="h-3.5 w-3.5" aria-hidden="true" />
          <span>添柴火（{logs}/3）</span>
        </button>
        <button
          type="button"
          onClick={() => {
            playCraftSuccessSound();
            setRoasted(true);
          }}
          disabled={roasted}
          className="mc-btn min-h-[42px] px-4 py-2 text-xs font-medium disabled:opacity-60"
        >
          {roasted ? '棉花糖烤好囉！' : '烤顆棉花糖'}
        </button>
      </div>
    </div>
  );
}

/* 12/28: 年末小回顧 */
const REVIEW_PROMPTS = [
  {title: '今年最得意的一件小事', tip: '哪怕只是早睡一天或學會一個小工具，都超值得鼓勵自己！'},
  {title: '今年最喜歡的放鬆時刻', tip: '追哪部動漫、玩哪款遊戲，或是和誰聊了超久？'},
  {title: '想謝謝的一個人', tip: '也別忘了謝謝這一年默默努力、沒輕言放棄的自己。'},
  {title: '2027 最想嘗試的新冒險', tip: '先選一件小小又好玩的事，跨年之後就慢慢試試看！'},
];

export function YearReviewGift() {
  const [idx, setIdx] = useState(0);
  const current = REVIEW_PROMPTS[idx];

  return (
    <div className="flex flex-col items-center text-center">
      <div className="mc-slot w-full max-w-[380px] p-5">
        <p className="text-xs font-medium tabular-nums text-milk-accent">
          回顧小卡 {idx + 1} / {REVIEW_PROMPTS.length}
        </p>
        <h5 className="mt-2 font-serif text-lg font-semibold text-cocoa">
          {current.title}
        </h5>
        <p className="mt-2.5 text-sm leading-[1.75] text-cocoa-muted">
          {current.tip}
        </p>
      </div>

      <div className="mt-5 flex gap-3">
        <button
          type="button"
          onClick={() =>
            setIdx((i) => (i - 1 + REVIEW_PROMPTS.length) % REVIEW_PROMPTS.length)
          }
          className="mc-btn-secondary min-h-[42px] px-5 py-2 text-xs font-medium"
        >
          上一張
        </button>
        <button
          type="button"
          onClick={() => setIdx((i) => (i + 1) % REVIEW_PROMPTS.length)}
          className="mc-btn min-h-[42px] px-5 py-2 text-xs font-medium"
        >
          下一張
        </button>
      </div>
    </div>
  );
}

/* 12/29: 幸運方塊抽抽樂 */
const LUCKY_BUFFS = [
  {title: '專注力 +25%', desc: '做筆記與寫程式時思路特別順暢。'},
  {title: '好心情 +100%', desc: '遇見喜歡的小驚喜機率大幅提升！'},
  {title: '挖鑽好運 UP', desc: '不管玩遊戲還是找資料都特別幸運。'},
  {title: '夥伴默契 +50%', desc: '和朋友合作溝通起來輕鬆又開心。'},
  {title: '早睡充電滿格', desc: '今晚特別好睡，明天精神超亮！'},
];

export function LuckyBlockGift() {
  const [buff, setBuff] = useState<(typeof LUCKY_BUFFS)[number] | null>(null);

  const roll = () => {
    playCraftSuccessSound();
    setBuff(LUCKY_BUFFS[Math.floor(Math.random() * LUCKY_BUFFS.length)]);
  };

  return (
    <div className="flex flex-col items-center text-center">
      <button
        type="button"
        onClick={roll}
        aria-label="敲開幸運方塊"
        className="flex h-28 w-28 cursor-pointer items-center justify-center border-4 border-[#6e4c0e] bg-[#f5c242] font-serif text-5xl font-bold text-[#3b2604] shadow-[4px_4px_0_rgba(0,0,0,0.28)] transition-transform hover:scale-105 active:scale-95"
      >
        ?
      </button>

      {buff ? (
        <div className="mc-slot mt-5 w-full max-w-[340px] p-4">
          <p className="font-serif text-lg font-bold text-milk-accent">
            {buff.title}
          </p>
          <p className="mt-1.5 text-sm text-cocoa-muted">{buff.desc}</p>
        </div>
      ) : (
        <p className="mt-4 text-sm text-cocoa-muted">
          點一下金色問號幸運方塊，看看今天抽到什麼跨年 Buff！
        </p>
      )}

      <button
        type="button"
        onClick={roll}
        className="mc-btn mt-4 inline-flex min-h-[42px] items-center gap-1.5 px-6 py-2 text-sm font-medium"
      >
        <RotateCcw className="h-4 w-4" aria-hidden="true" />
        <span>{buff ? '再敲一次' : '敲開幸運方塊'}</span>
      </button>
    </div>
  );
}

/* 12/30: 跨年裝備檢查 */
const PREP_ITEMS = [
  '充飽電的手機與行動電源',
  '保暖外套、圍巾或小毯子',
  '一杯熱呼呼的飲料或零食',
  '寫在心裡的新年小願望',
  '輕鬆又期待跨年的好心情',
];

export function NewYearChecklistGift() {
  const [checked, setChecked] = useState<string[]>([]);
  const allDone = checked.length === PREP_ITEMS.length;

  const toggle = (item: string) => {
    setChecked((prev) => {
      const exists = prev.includes(item);
      const next = exists ? prev.filter((x) => x !== item) : [...prev, item];
      if (!exists && next.length === PREP_ITEMS.length) playCraftSuccessSound();
      else playPlaceSound();
      return next;
    });
  };

  return (
    <div className="flex flex-col items-center">
      <ul className="w-full max-w-[380px] space-y-2.5">
        {PREP_ITEMS.map((item) => {
          const isChecked = checked.includes(item);
          return (
            <li key={item}>
              <button
                type="button"
                onClick={() => toggle(item)}
                aria-pressed={isChecked}
                className="mc-slot flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-left text-sm transition-colors hover:border-milk-accent"
              >
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center border-2 border-[#3c372e] ${
                    isChecked ? 'bg-[#4e9a35] text-white' : 'bg-milk-surface'
                  }`}
                  aria-hidden="true"
                >
                  {isChecked && <Check className="h-3.5 w-3.5" />}
                </span>
                <span
                  className={
                    isChecked ? 'text-cocoa-muted line-through' : 'text-cocoa'
                  }
                >
                  {item}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <p className="mt-4 text-center text-sm text-cocoa-muted" aria-live="polite">
        {allDone
          ? '裝備全部準備完成！明天一起迎接 2027 吧！'
          : `已準備 ${checked.length} / ${PREP_ITEMS.length} 項`}
      </p>
    </div>
  );
}
