import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {Snowflake} from 'lucide-react';
import {
  ADVENT_GIFTS,
  getGiftUnlockStatus,
  loadOpenedGifts,
  resolveAdventDate,
  saveOpenedGifts,
  type AdventGift,
} from '../data/adventCalendar';
import {AdventGiftBox} from './AdventGiftBox';
import {AdventGiftModal} from './AdventGiftModal';
import {playCraftSuccessSound, playErrorSound} from '../utils/mcAudio';

interface AdventCalendarProps {
  snowEnabled: boolean;
  onToggleSnow: () => void;
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function AdventCalendar({
  snowEnabled,
  onToggleSnow,
}: AdventCalendarProps) {
  const dateInfo = useMemo(() => resolveAdventDate(), []);

  // Test mode (?day=MMDD) never reads or writes opened gifts to localStorage
  const [openedKeys, setOpenedKeys] = useState<string[]>(() =>
    dateInfo.isTestMode ? [] : loadOpenedGifts(),
  );
  const [shakingKey, setShakingKey] = useState<string | null>(null);
  const [poppingKey, setPoppingKey] = useState<string | null>(null);
  const [lockedMessage, setLockedMessage] = useState<string | null>(null);
  const [activeGift, setActiveGift] = useState<AdventGift | null>(null);

  const shakeTimerRef = useRef<number | null>(null);
  const popTimerRef = useRef<number | null>(null);
  const msgTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (shakeTimerRef.current !== null) window.clearTimeout(shakeTimerRef.current);
      if (popTimerRef.current !== null) window.clearTimeout(popTimerRef.current);
      if (msgTimerRef.current !== null) window.clearTimeout(msgTimerRef.current);
    };
  }, []);

  // Persist opened gifts only when NOT in test mode
  useEffect(() => {
    if (!dateInfo.isTestMode) {
      saveOpenedGifts(openedKeys);
    }
  }, [openedKeys, dateInfo.isTestMode]);

  const handleGiftClick = useCallback(
    (gift: AdventGift) => {
      const status = getGiftUnlockStatus(gift, dateInfo);

      if (status === 'locked') {
        playErrorSound();
        setLockedMessage(`${gift.fullDateLabel}才能拆開這份禮物喔！`);
        if (msgTimerRef.current !== null) window.clearTimeout(msgTimerRef.current);
        msgTimerRef.current = window.setTimeout(() => setLockedMessage(null), 2600);

        if (!prefersReducedMotion()) {
          setShakingKey(null);
          window.requestAnimationFrame(() => {
            setShakingKey(gift.key);
            if (shakeTimerRef.current !== null) {
              window.clearTimeout(shakeTimerRef.current);
            }
            shakeTimerRef.current = window.setTimeout(() => setShakingKey(null), 460);
          });
        }
        return;
      }

      const alreadyOpened = openedKeys.includes(gift.key);
      if (alreadyOpened || prefersReducedMotion()) {
        if (!alreadyOpened) {
          setOpenedKeys((prev) =>
            prev.includes(gift.key) ? prev : [...prev, gift.key],
          );
          playCraftSuccessSound();
        }
        setActiveGift(gift);
        return;
      }

      // First open: lid pops up + confetti burst, then open modal
      if (poppingKey) return;
      playCraftSuccessSound();
      setPoppingKey(gift.key);
      setOpenedKeys((prev) =>
        prev.includes(gift.key) ? prev : [...prev, gift.key],
      );

      if (popTimerRef.current !== null) window.clearTimeout(popTimerRef.current);
      popTimerRef.current = window.setTimeout(() => {
        setPoppingKey(null);
        setActiveGift(gift);
      }, 620);
    },
    [dateInfo, openedKeys, poppingKey],
  );

  const snowfallUnlocked = openedKeys.includes('1221') || snowEnabled;

  return (
    <div className="mc-panel overflow-x-hidden p-5 sm:p-8">
      {/* Header row */}
      <div className="flex flex-col items-start justify-between gap-4 border-b border-milk-border pb-5 sm:flex-row sm:items-center">
        <div>
          <h3 className="font-serif text-xl font-semibold text-cocoa sm:text-2xl">
            跨年倒數日曆（12/21 – 12/31）
          </h3>
          <p className="mt-1.5 text-sm leading-[1.75] text-cocoa-muted">
            每天都能拆開一個立體禮盒！錯過的日期可以補拆，1 月 1 日以後全部禮盒都會解鎖。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="mc-slot px-3 py-1.5 text-xs font-semibold tabular-nums text-cocoa">
            已拆開 {openedKeys.length} / {ADVENT_GIFTS.length} 份
          </span>

          {snowfallUnlocked && (
            <button
              type="button"
              onClick={onToggleSnow}
              aria-pressed={snowEnabled}
              className={`inline-flex min-h-[36px] items-center gap-1.5 px-3 py-1 text-xs font-medium ${
                snowEnabled ? 'mc-btn' : 'mc-btn-secondary'
              }`}
            >
              <Snowflake className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{snowEnabled ? '飄雪：開' : '飄雪：關'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Prominent Test Mode Notice */}
      {dateInfo.isTestMode && (
        <div
          role="status"
          className="mt-4 border-2 border-[#b87324] bg-[#fff1cc] px-4 py-2.5 text-xs font-medium text-[#593506] sm:text-sm"
        >
          測試模式中：目前假設今天是 <strong>{dateInfo.label}</strong>（不會記錄拆過的禮物到瀏覽器）。
        </div>
      )}

      {/* Locked feedback banner */}
      {lockedMessage && (
        <div
          role="alert"
          aria-live="polite"
          className="mc-slot mt-4 px-4 py-2.5 text-xs font-medium text-cocoa sm:text-sm"
        >
          {lockedMessage}
        </div>
      )}

      {/* Responsive 3D Gift Box Grid: strictly 2 columns on mobile */}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 md:gap-4">
        {ADVENT_GIFTS.map((gift) => (
          <AdventGiftBox
            key={gift.key}
            gift={gift}
            status={getGiftUnlockStatus(gift, dateInfo)}
            opened={openedKeys.includes(gift.key)}
            shaking={shakingKey === gift.key}
            popping={poppingKey === gift.key}
            onClick={() => handleGiftClick(gift)}
          />
        ))}
      </div>

      {/* Date helper footer */}
      <p className="mt-5 text-xs text-cocoa-muted">
        目前判斷日期：{dateInfo.label}
        {dateInfo.isTestMode ? '（測試模式）' : '（依你的裝置日期判斷）'}
      </p>

      {/* Gift Detail Modal */}
      {activeGift && (
        <AdventGiftModal
          gift={activeGift}
          snowEnabled={snowEnabled}
          onToggleSnow={onToggleSnow}
          onClose={() => setActiveGift(null)}
        />
      )}
    </div>
  );
}
