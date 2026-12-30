import {useCallback, useEffect, useRef, useState} from 'react';
import {Check, Copy, RotateCcw, X} from 'lucide-react';
import {
  FORTUNE_CATEGORIES,
  FORTUNE_LOTS,
  resolveJiaobei,
  type FortuneCategory,
  type FortuneLot,
  type FortuneLuck,
  type JiaobeiResult,
} from '../data/fortuneLots';
import {FortuneDispenserSvg, JiaobeiCupSvg} from './FortuneSvgs';
import {FortuneMobIcon} from './FortuneMobIcon';
import {
  playCraftSuccessSound,
  playDispenserSound,
  playFortuneRevealSound,
  playPlaceSound,
} from '../utils/mcAudio';

type ModalStep = 'CATEGORY' | 'DISPENSE' | 'TOSS' | 'RESULT';

interface LuckParticle {
  id: number;
  dx: number;
  dy: number;
  size: number;
  color: string;
  dur: number;
  delay: number;
  leftPct: number;
  topPct: number;
}

const DAJI_COLORS = ['#f5c242', '#4cc95d', '#ef5b50', '#3ecbe8', '#ffe38a'];
const ZHONGJI_COLORS = ['#f5c242', '#e89638', '#ffe082'];
const XIAOJI_COLORS = ['#7ed973', '#bcecb4', '#f7f1d0'];

function buildLuckParticles(luck: FortuneLuck): LuckParticle[] {
  if (luck === '吉') return [];

  const count = luck === '大吉' ? 20 : luck === '中吉' ? 10 : 5;
  const colors =
    luck === '大吉'
      ? DAJI_COLORS
      : luck === '中吉'
        ? ZHONGJI_COLORS
        : XIAOJI_COLORS;
  const maxDist = luck === '大吉' ? 150 : luck === '中吉' ? 104 : 68;
  const minDist = luck === '大吉' ? 68 : luck === '中吉' ? 48 : 34;

  return Array.from({length: count}, (_, i) => {
    const angle = (Math.PI * 2 * i) / count + (i % 2 === 0 ? -0.14 : 0.14);
    const dist = minDist + ((i * 37) % Math.max(1, maxDist - minDist));
    const dx = Math.round(Math.cos(angle) * dist);
    const dy = Math.round(Math.sin(angle) * dist * 0.78);
    const size = luck === '大吉' ? (i % 3 === 0 ? 10 : 8) : luck === '中吉' ? 7 : 6;
    const dur = luck === '大吉' ? 1.35 + (i % 4) * 0.16 : 1.1 + (i % 3) * 0.15;
    const delay = (i % 5) * 0.06;
    return {
      id: i,
      dx,
      dy,
      size,
      color: colors[i % colors.length],
      dur,
      delay,
      leftPct: 50,
      topPct: luck === '大吉' ? 32 : 28,
    };
  });
}

const LUCK_STYLES: Record<
  FortuneLuck,
  {
    cardClass: string;
    badgeClass: string;
    headingClass: string;
    mobBoxClass: string;
    missionBoxClass: string;
  }
> = {
  大吉: {
    cardClass: 'border-[#c8961c] bg-[#fff9e6] luck-card-daji',
    badgeClass: 'border-[#a8750b] bg-[#e5a93c] text-[#1f1606]',
    headingClass: 'text-[#8c6006]',
    mobBoxClass: 'border-[#e0b84f] bg-[#fff2c2]',
    missionBoxClass: 'border-[#e0b84f] bg-[#fff0b8]',
  },
  中吉: {
    cardClass:
      'border-[#b87324] bg-[#fdf6e3] shadow-[0_0_16px_rgba(217,138,43,0.28),4px_4px_0_rgba(0,0,0,0.22)]',
    badgeClass: 'border-[#8f5514] bg-[#d98a2b] text-[#fffaf0]',
    headingClass: 'text-[#8a5112]',
    mobBoxClass: 'border-[#d8b07a] bg-[#f8ead0]',
    missionBoxClass: 'border-[#d8b07a] bg-[#f5e3c2]',
  },
  小吉: {
    cardClass:
      'border-[#4c8f3b] bg-[#fcf9ea] shadow-[0_0_12px_rgba(93,168,71,0.2),4px_4px_0_rgba(0,0,0,0.2)]',
    badgeClass: 'border-[#346927] bg-[#5da847] text-[#fffaf0]',
    headingClass: 'text-[#316625]',
    mobBoxClass: 'border-[#a3cc94] bg-[#edf6e7]',
    missionBoxClass: 'border-[#b9d4a6] bg-[#f0f4e3]',
  },
  吉: {
    cardClass:
      'border-[#9c2f24] bg-[#fdf6e3] shadow-[0_0_8px_rgba(156,47,36,0.12),4px_4px_0_rgba(0,0,0,0.22)]',
    badgeClass: 'border-[#9c2f24] bg-[#c93b2e] text-[#fffaf0]',
    headingClass: 'text-[#8c2d23]',
    mobBoxClass: 'border-[#d4ba8f] bg-[#f7ecd2]',
    missionBoxClass: 'border-[#d4ba8f] bg-[#f5e8cb]',
  },
};

export function NewYearFortune() {
  const [isOpen, setIsOpen] = useState(false);
  const [step, setStep] = useState<ModalStep>('CATEGORY');
  const [category, setCategory] = useState<FortuneCategory>('學業');

  // Dispenser state
  const [isCharging, setIsCharging] = useState(false);
  const [isFiring, setIsFiring] = useState(false);

  // Drawn lot & jiaobei state
  const [currentLot, setCurrentLot] = useState<FortuneLot | null>(null);
  const [tossCount, setTossCount] = useState(0);
  const [jiaobeiResult, setJiaobeiResult] = useState<JiaobeiResult | null>(null);
  const [isTossing, setIsTossing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [revealBurstKey, setRevealBurstKey] = useState(0);

  const stickPoppedRef = useRef(false);
  const chargeTimerRef = useRef<number | null>(null);
  const stepTimerRef = useRef<number | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const triggerBtnRef = useRef<HTMLButtonElement | null>(null);

  const clearTimers = useCallback(() => {
    if (chargeTimerRef.current !== null) {
      window.clearTimeout(chargeTimerRef.current);
      chargeTimerRef.current = null;
    }
    if (stepTimerRef.current !== null) {
      window.clearTimeout(stepTimerRef.current);
      stepTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  const resetForDispense = useCallback(
    (resetTossCount = false) => {
      clearTimers();
      stickPoppedRef.current = false;
      setIsCharging(false);
      setIsFiring(false);
      setCurrentLot(null);
      setJiaobeiResult(null);
      setCopied(false);
      if (resetTossCount) setTossCount(0);
      setStep('DISPENSE');
    },
    [clearTimers],
  );

  const handleOpen = () => {
    clearTimers();
    stickPoppedRef.current = false;
    setIsCharging(false);
    setIsFiring(false);
    setCurrentLot(null);
    setTossCount(0);
    setJiaobeiResult(null);
    setCopied(false);
    setStep('CATEGORY');
    setIsOpen(true);
  };

  const handleClose = useCallback(() => {
    clearTimers();
    setIsOpen(false);
    setIsCharging(false);
    setIsFiring(false);
    window.setTimeout(() => {
      triggerBtnRef.current?.focus();
    }, 0);
  }, [clearTimers]);

  // Focus close button on open & allow Esc to close
  useEffect(() => {
    if (!isOpen) return;
    closeBtnRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        handleClose();
      }
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, handleClose]);

  const handleFireDispenser = useCallback(() => {
    // 確保同一次發射只會跳出一支籤
    if (stickPoppedRef.current || isCharging || isFiring) return;
    stickPoppedRef.current = true;

    clearTimers();
    setIsCharging(true);
    playPlaceSound();

    chargeTimerRef.current = window.setTimeout(() => {
      setIsCharging(false);
      setIsFiring(true);
      playDispenserSound();

      const lot = FORTUNE_LOTS[Math.floor(Math.random() * FORTUNE_LOTS.length)];
      setCurrentLot(lot);
      setJiaobeiResult(null);

      stepTimerRef.current = window.setTimeout(() => {
        setIsFiring(false);
        setStep('TOSS');
      }, 720);
    }, 320);
  }, [clearTimers, isCharging, isFiring]);

  const handleTossJiaobei = () => {
    if (isTossing || !currentLot) return;
    setIsTossing(true);
    setJiaobeiResult(null);
    playPlaceSound();

    stepTimerRef.current = window.setTimeout(() => {
      const nextCount = tossCount + 1;
      const result = resolveJiaobei(nextCount);
      setTossCount(nextCount);
      setJiaobeiResult(result);
      setIsTossing(false);
      if (result.outcome === 'sheng') {
        playCraftSuccessSound();
      }
    }, 420);
  };

  const handleRevealResult = () => {
    if (!currentLot) return;
    setRevealBurstKey((k) => k + 1);
    setStep('RESULT');
    playFortuneRevealSound(currentLot.luck);
  };

  const handleCopyFortune = async () => {
    if (!currentLot) return;
    const text = [
      `【2027 新年籤 · ${category}】`,
      `${currentLot.numberLabel}（${currentLot.luck}）`,
      '',
      ...currentLot.poem,
      '',
      `白話解釋：${currentLot.plainMeaning}`,
      `你的麥塊生物：${currentLot.mob.name} — ${currentLot.mob.description}`,
      `${category}建議：${currentLot.advice[category]}`,
      `這個月的小任務：${currentLot.monthlyMission}`,
    ].join('\n');

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const area = document.createElement('textarea');
        area.value = text;
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.focus();
        area.select();
        document.execCommand('copy');
        document.body.removeChild(area);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const luckStyle = currentLot ? LUCK_STYLES[currentLot.luck] : LUCK_STYLES['吉'];
  const luckParticles = currentLot ? buildLuckParticles(currentLot.luck) : [];

  return (
    <div className="mc-panel p-5 sm:p-8">
      <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
        <div className="flex items-center gap-5">
          <div className="hidden shrink-0 sm:block">
            <div className="scale-90">
              <FortuneDispenserSvg firing={false} charging={false} />
            </div>
          </div>
          <div>
            <h3 className="font-serif text-xl font-semibold text-cocoa sm:text-2xl">
              2027 新年籤
            </h3>
            <p className="mt-2 max-w-[42ch] text-sm leading-[1.8] text-cocoa-muted">
              選一個想求的類別（學業、感情、健康或玩遊戲），啟動麥塊發射器射出一支新年籤，再擲筊確認，看看今年的小祝福與代表你的麥塊生物吧！
            </p>
            <p className="mt-2 text-xs text-cocoa-muted">
              按一顆鍵就能發射抽籤，完整支援鍵盤與手機操作。
            </p>
          </div>
        </div>

        <button
          ref={triggerBtnRef}
          type="button"
          onClick={handleOpen}
          className="mc-btn inline-flex min-h-[48px] shrink-0 items-center justify-center whitespace-nowrap px-7 py-3 text-base font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-milk-accent"
        >
          抽一支
        </button>
      </div>

      {/* Interactive Fortune Modal */}
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="fortune-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/65 p-3 sm:p-6"
          onClick={(event) => {
            if (event.target === event.currentTarget) handleClose();
          }}
        >
          <div className="mc-panel relative my-auto max-h-[92vh] w-full max-w-[600px] overflow-x-hidden overflow-y-auto p-5 sm:p-7">
            {/* Modal header */}
            <div className="flex items-center justify-between gap-4 border-b border-milk-border pb-4">
              <div>
                <h4
                  id="fortune-modal-title"
                  className="font-serif text-lg font-semibold text-cocoa sm:text-xl"
                >
                  2027 新年籤
                </h4>
                <p className="mt-0.5 text-xs text-cocoa-muted">
                  {step === 'CATEGORY' && '步驟 1 / 4：選擇想求的類別'}
                  {step === 'DISPENSE' && `步驟 2 / 4：用發射器為「${category}」抽一支籤`}
                  {step === 'TOSS' && '步驟 3 / 4：擲筊確認這支籤（最多 3 次）'}
                  {step === 'RESULT' && `步驟 4 / 4：展開「${category}」新年籤紙`}
                </p>
              </div>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={handleClose}
                aria-label="關閉求籤視窗"
                className="mc-btn-secondary inline-flex min-h-[40px] min-w-[40px] items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-milk-accent"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {/* Step 1: Select Category */}
            {step === 'CATEGORY' && (
              <div className="mt-6">
                <p className="text-sm text-cocoa-muted">
                  想問問新的一年哪方面的運勢與小建議？
                </p>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  {FORTUNE_CATEGORIES.map((item) => {
                    const selected = category === item;
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setCategory(item)}
                        aria-pressed={selected}
                        className={`min-h-[54px] px-4 py-3 text-base font-medium transition-colors duration-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-milk-accent ${
                          selected ? 'mc-btn' : 'mc-btn-secondary'
                        }`}
                      >
                        {item}
                      </button>
                    );
                  })}
                </div>
                <div className="mt-7 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => resetForDispense(true)}
                    className="mc-btn min-h-[44px] w-full px-6 py-2.5 text-sm font-medium sm:w-auto"
                  >
                    前往發射器
                  </button>
                </div>
              </div>
            )}

            {/* Step 2: Minecraft Dispenser Launch */}
            {step === 'DISPENSE' && (
              <div className="mt-6 flex flex-col items-center text-center">
                <p className="text-sm text-cocoa-muted" aria-live="polite">
                  {isFiring
                    ? '咚！新年籤射出來囉，準備擲筊確認…'
                    : isCharging
                      ? '發射器充能中…'
                      : `已選「${category}」，按下按鈕讓發射器射出一支籤吧！`}
                </p>

                <div className="mt-4 flex items-center justify-center overflow-hidden py-2">
                  <FortuneDispenserSvg firing={isFiring} charging={isCharging} />
                </div>

                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={handleFireDispenser}
                    disabled={isCharging || isFiring}
                    className="mc-btn min-h-[48px] px-8 py-2.5 text-sm font-medium disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-milk-accent"
                  >
                    {isFiring
                      ? '發射中…'
                      : isCharging
                        ? '蓄力中…'
                        : '發射抽籤'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep('CATEGORY')}
                    disabled={isCharging || isFiring}
                    className="mc-btn-secondary min-h-[48px] px-4 py-2.5 text-sm font-medium disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-milk-accent"
                  >
                    換類別
                  </button>
                </div>
              </div>
            )}

            {/* Step 3: Toss Jiaobei */}
            {step === 'TOSS' && currentLot && (
              <div className="mt-6 flex flex-col items-center text-center">
                <p className="font-serif text-lg font-medium text-cocoa">
                  發射器射出「{currentLot.numberLabel}」，擲筊確認看看吧！
                </p>
                <p className="mt-1 text-xs text-cocoa-muted">
                  一平一凸為聖筊 · 兩平為笑筊 · 兩凸為陰筊（第 {tossCount} / 3 次）
                </p>

                <div className="mc-slot mt-5 flex min-h-[132px] w-full items-center justify-center gap-6 px-4 py-5 sm:gap-10">
                  {isTossing ? (
                    <span className="font-serif text-base text-cocoa-muted">
                      擲筊中…
                    </span>
                  ) : jiaobeiResult ? (
                    <>
                      <JiaobeiCupSvg
                        face={jiaobeiResult.leftFace}
                        side="left"
                      />
                      <JiaobeiCupSvg
                        face={jiaobeiResult.rightFace}
                        side="right"
                      />
                    </>
                  ) : (
                    <>
                      <JiaobeiCupSvg face="flat" side="left" />
                      <JiaobeiCupSvg face="round" side="right" />
                    </>
                  )}
                </div>

                {jiaobeiResult && (
                  <div className="mt-4 w-full" aria-live="polite">
                    <p className="font-serif text-xl font-semibold text-cocoa">
                      {jiaobeiResult.title}
                    </p>
                    <p className="mt-1.5 text-sm text-cocoa-muted">
                      {jiaobeiResult.description}
                    </p>
                  </div>
                )}

                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  {!jiaobeiResult && (
                    <button
                      type="button"
                      onClick={handleTossJiaobei}
                      disabled={isTossing}
                      className="mc-btn min-h-[44px] px-7 py-2.5 text-sm font-medium disabled:opacity-60"
                    >
                      {isTossing ? '擲筊中…' : '擲筊確認'}
                    </button>
                  )}

                  {jiaobeiResult?.outcome === 'sheng' && (
                    <button
                      type="button"
                      onClick={handleRevealResult}
                      className="mc-btn min-h-[44px] px-7 py-2.5 text-sm font-medium"
                    >
                      展開籤紙
                    </button>
                  )}

                  {jiaobeiResult?.outcome === 'xiao' && (
                    <button
                      type="button"
                      onClick={handleTossJiaobei}
                      disabled={isTossing}
                      className="mc-btn min-h-[44px] px-7 py-2.5 text-sm font-medium"
                    >
                      再擲一次
                    </button>
                  )}

                  {jiaobeiResult?.outcome === 'yin' && (
                    <button
                      type="button"
                      onClick={() => resetForDispense(false)}
                      className="mc-btn min-h-[44px] px-7 py-2.5 text-sm font-medium"
                    >
                      回發射器重抽
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Step 4: Unrolled Fortune Slip with Tiered Luck Effects */}
            {step === 'RESULT' && currentLot && (
              <div className="relative mt-6">
                {/* Tiered celebratory pixel sparks overlay (pointer-events-none) */}
                {luckParticles.length > 0 && (
                  <div
                    key={revealBurstKey}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
                  >
                    {luckParticles.map((p) => (
                      <span
                        key={p.id}
                        className="luck-particle absolute block"
                        style={
                          {
                            left: `${p.leftPct}%`,
                            top: `${p.topPct}%`,
                            width: `${p.size}px`,
                            height: `${p.size}px`,
                            backgroundColor: p.color,
                            '--lx': `${p.dx}px`,
                            '--ly': `${p.dy}px`,
                            '--ldur': `${p.dur}s`,
                            '--ldelay': `${p.delay}s`,
                          } as React.CSSProperties
                        }
                      />
                    ))}
                  </div>
                )}

                <div
                  className={`relative border-4 p-4 text-[#2b1e14] sm:p-6 ${luckStyle.cardClass}`}
                >
                  {/* Slip header */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#c9b08a] pb-3">
                    <div className="flex items-baseline gap-2.5">
                      <span className="font-serif text-lg font-bold sm:text-xl">
                        {currentLot.numberLabel}
                      </span>
                      <span className="text-xs text-[#6e5038]">
                        所求：{category}
                      </span>
                    </div>
                    <span
                      className={`border-2 px-3 py-0.5 text-sm font-bold ${luckStyle.badgeClass}`}
                    >
                      {currentLot.luck}
                    </span>
                  </div>

                  {/* Vertical 4-line poem (right to left), mobile-safe width */}
                  <div className="my-5 flex justify-center overflow-x-hidden py-2">
                    <div
                      dir="rtl"
                      className="flex flex-row justify-center gap-3.5 sm:gap-6"
                    >
                      {currentLot.poem.map((line, idx) => (
                        <p
                          key={idx}
                          className="font-serif text-lg font-semibold leading-none tracking-[0.22em] text-[#2b1e14] [writing-mode:vertical-rl] sm:text-xl"
                        >
                          {line}
                        </p>
                      ))}
                    </div>
                  </div>

                  {/* Meaning, Your Minecraft Mob, Category Advice & Monthly Mission */}
                  <div className="space-y-3 border-t-2 border-[#c9b08a] pt-4 text-sm leading-[1.8]">
                    <div>
                      <span className={`font-semibold ${luckStyle.headingClass}`}>
                        白話解釋：
                      </span>
                      <span>{currentLot.plainMeaning}</span>
                    </div>

                    {/* 你的麥塊生物 */}
                    <div
                      className={`flex items-start gap-3.5 border-2 p-3 ${luckStyle.mobBoxClass}`}
                    >
                      <div className="shrink-0 border-2 border-[#6e5438] bg-[#fffaf0] p-1">
                        <FortuneMobIcon
                          mobId={currentLot.mob.id}
                          className="h-12 w-12"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                          <span
                            className={`text-xs font-semibold ${luckStyle.headingClass}`}
                          >
                            你的麥塊生物
                          </span>
                          <span className="font-serif text-base font-bold text-[#2b1e14]">
                            {currentLot.mob.name}
                          </span>
                        </div>
                        <p className="mt-1 text-xs leading-[1.65] text-[#4a3624] sm:text-sm">
                          {currentLot.mob.description}
                        </p>
                      </div>
                    </div>

                    <div>
                      <span className={`font-semibold ${luckStyle.headingClass}`}>
                        {category}建議：
                      </span>
                      <span>{currentLot.advice[category]}</span>
                    </div>

                    <div
                      className={`border-2 px-3 py-2 ${luckStyle.missionBoxClass}`}
                    >
                      <span className="font-semibold text-[#6b4410]">
                        這個月的小任務：
                      </span>
                      <span>{currentLot.monthlyMission}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={handleCopyFortune}
                    className="mc-btn inline-flex min-h-[44px] items-center gap-1.5 px-5 py-2.5 text-sm font-medium"
                  >
                    {copied ? (
                      <>
                        <Check className="h-4 w-4" aria-hidden="true" />
                        <span>已複製籤文！</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" aria-hidden="true" />
                        <span>複製籤文</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      resetForDispense(true);
                      setStep('CATEGORY');
                    }}
                    className="mc-btn-secondary inline-flex min-h-[44px] items-center gap-1.5 px-5 py-2.5 text-sm font-medium"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    <span>再抽一支</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
