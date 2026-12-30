import {useCallback, useEffect, useRef, useState} from 'react';
import {
  Check,
  Download,
  RefreshCw,
  RotateCcw,
  RotateCw,
  Trash2,
} from 'lucide-react';
import {
  BLESSING_COLORS,
  BLESSING_FONTS,
  MAX_BACK_MESSAGE_LENGTH,
  MAX_BLESSING_LENGTH,
  MAX_RECIPIENT_LENGTH,
  MAX_STICKERS,
  POSTCARD_BACKGROUNDS,
  POSTCARD_HEIGHT,
  POSTCARD_STICKERS,
  POSTCARD_WIDTH,
  SAMPLE_BLESSINGS,
  clampTextByGraphemes,
  countGraphemes,
  type BackgroundId,
  type BlessingFontId,
  type PlacedSticker,
  type PostcardBackState,
  type PostcardFrontState,
  type StickerId,
} from '../data/postcardData';
import {
  drawPostcardBack,
  drawPostcardFront,
  ensurePostcardFontsLoaded,
  renderAndDownloadPostcard,
} from '../utils/postcardRenderer';
import {BackgroundThumb, StickerThumb} from './PostcardThumbnails';
import {playPlaceSound} from '../utils/mcAudio';

type StickerTab = 'all' | 'newyear' | 'minecraft';

let stickerSeq = 1;

export function PostcardWorkshop() {
  const [isFlipped, setIsFlipped] = useState(false);

  // Front state
  const [backgroundId, setBackgroundId] = useState<BackgroundId>('mc-village');
  const [blessing, setBlessing] = useState<string>(SAMPLE_BLESSINGS[0]);
  const [fontId, setFontId] = useState<BlessingFontId>('pixel');
  const [colorId, setColorId] = useState<string>('gold');
  const [stickers, setStickers] = useState<PlacedSticker[]>([
    {
      uid: 'init-lantern',
      stickerId: 'lantern',
      x: 215,
      y: 235,
      scale: 1.05,
      rotation: -6,
    },
    {
      uid: 'init-axolotl',
      stickerId: 'mc-axolotl',
      x: 1275,
      y: 265,
      scale: 1,
      rotation: 8,
    },
  ]);
  const [selectedUid, setSelectedUid] = useState<string | null>(null);
  const [stickerTab, setStickerTab] = useState<StickerTab>('all');

  // Back state
  const [backMessage, setBackMessage] = useState<string>(
    '嗨！謝謝你這一年來的陪伴與照顧，希望 2027 我們都平安健康、每天開心！有機會再一起聊天或玩麥塊吧 ✨',
  );
  const [recipient, setRecipient] = useState<string>('親愛的朋友');

  // Export & font status
  const [fontsReady, setFontsReady] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  const frontCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const backCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef<{
    uid: string;
    startClientX: number;
    startClientY: number;
    origX: number;
    origY: number;
    rectWidth: number;
    rectHeight: number;
  } | null>(null);
  const noticeTimerRef = useRef<number | null>(null);

  // Load Google Fonts early so preview matches export accurately
  useEffect(() => {
    let active = true;
    void ensurePostcardFontsLoaded().then(() => {
      if (active) setFontsReady(true);
    });
    return () => {
      active = false;
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
    };
  }, []);

  const frontState: PostcardFrontState = {
    backgroundId,
    blessing,
    fontId,
    colorId,
    stickers,
  };

  const backState: PostcardBackState = {
    message: backMessage,
    recipient,
    fontId,
  };

  // Draw live front preview using exact 1500x1000 renderer
  useEffect(() => {
    const canvas = frontCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    drawPostcardFront(ctx, {backgroundId, blessing, fontId, colorId, stickers});
  }, [backgroundId, blessing, fontId, colorId, stickers, fontsReady]);

  // Draw live back preview using exact 1500x1000 renderer
  useEffect(() => {
    const canvas = backCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    drawPostcardBack(ctx, {message: backMessage, recipient, fontId});
  }, [backMessage, recipient, fontId, fontsReady]);

  const showNotice = useCallback((text: string) => {
    setExportNotice(text);
    if (noticeTimerRef.current !== null) {
      window.clearTimeout(noticeTimerRef.current);
    }
    noticeTimerRef.current = window.setTimeout(() => {
      setExportNotice(null);
    }, 3200);
  }, []);

  const handleAddSticker = (stickerId: StickerId) => {
    if (stickers.length >= MAX_STICKERS) return;
    const offsetIndex = stickers.length % 6;
    const uid = `st-${Date.now()}-${stickerSeq++}`;
    const newSticker: PlacedSticker = {
      uid,
      stickerId,
      x: Math.min(POSTCARD_WIDTH - 140, Math.max(140, 620 + (offsetIndex - 2.5) * 68)),
      y: Math.min(POSTCARD_HEIGHT - 220, Math.max(150, 380 + (offsetIndex % 3 - 1) * 58)),
      scale: 1,
      rotation: 0,
    };
    setStickers((prev) => [...prev, newSticker]);
    setSelectedUid(uid);
    playPlaceSound();
  };

  const handleDeleteSticker = (uid: string) => {
    setStickers((prev) => prev.filter((item) => item.uid !== uid));
    setSelectedUid((prev) => (prev === uid ? null : prev));
  };

  const updateSelectedSticker = (
    updater: (sticker: PlacedSticker) => PlacedSticker,
  ) => {
    if (!selectedUid) return;
    setStickers((prev) =>
      prev.map((item) => (item.uid === selectedUid ? updater(item) : item)),
    );
  };

  const handleBringToFront = (uid: string) => {
    setStickers((prev) => {
      const target = prev.find((s) => s.uid === uid);
      if (!target) return prev;
      return [...prev.filter((s) => s.uid !== uid), target];
    });
  };

  const handleStickerPointerDown = (
    event: React.PointerEvent<HTMLDivElement>,
    sticker: PlacedSticker,
  ) => {
    event.stopPropagation();
    const overlay = overlayRef.current;
    if (!overlay) return;
    const rect = overlay.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    setSelectedUid(sticker.uid);
    handleBringToFront(sticker.uid);
    event.currentTarget.setPointerCapture?.(event.pointerId);

    dragStateRef.current = {
      uid: sticker.uid,
      startClientX: event.clientX,
      startClientY: event.clientY,
      origX: sticker.x,
      origY: sticker.y,
      rectWidth: rect.width,
      rectHeight: rect.height,
    };
  };

  const handleStickerPointerMove = (
    event: React.PointerEvent<HTMLDivElement>,
  ) => {
    const drag = dragStateRef.current;
    if (!drag) return;
    event.stopPropagation();

    const dx = ((event.clientX - drag.startClientX) / drag.rectWidth) * POSTCARD_WIDTH;
    const dy = ((event.clientY - drag.startClientY) / drag.rectHeight) * POSTCARD_HEIGHT;

    const nextX = Math.max(48, Math.min(POSTCARD_WIDTH - 48, Math.round(drag.origX + dx)));
    const nextY = Math.max(48, Math.min(POSTCARD_HEIGHT - 48, Math.round(drag.origY + dy)));

    setStickers((prev) =>
      prev.map((item) =>
        item.uid === drag.uid ? {...item, x: nextX, y: nextY} : item,
      ),
    );
  };

  const handleStickerPointerEnd = () => {
    dragStateRef.current = null;
  };

  const handleDownload = async () => {
    if (isExporting) return;
    setIsExporting(true);
    try {
      const side = isFlipped ? 'back' : 'front';
      const ok = await renderAndDownloadPostcard(side, frontState, backState);
      if (ok) {
        showNotice(
          side === 'front'
            ? '已下載正面 PNG（1500 × 1000）！'
            : '已下載背面 PNG（1500 × 1000）！',
        );
      } else {
        showNotice('匯出失敗，請再試一次。');
      }
    } finally {
      setIsExporting(false);
    }
  };

  const selectedSticker =
    stickers.find((s) => s.uid === selectedUid) ?? null;

  const visibleStickers =
    stickerTab === 'all'
      ? POSTCARD_STICKERS
      : POSTCARD_STICKERS.filter((s) => s.group === stickerTab);

  const blessingCount = countGraphemes(blessing);
  const backMessageCount = countGraphemes(backMessage);
  const recipientCount = countGraphemes(recipient);

  return (
    <div className="mc-panel p-5 sm:p-8">
      {/* Header row */}
      <div className="flex flex-col items-start justify-between gap-4 border-b border-milk-border pb-5 md:flex-row md:items-center">
        <div>
          <h3 className="font-serif text-xl font-semibold text-cocoa sm:text-2xl">
            2027 明信片工作坊
          </h3>
          <p className="mt-1.5 max-w-[54ch] text-sm leading-[1.75] text-cocoa-muted">
            挑選風景或麥塊美景背景、貼上節慶與小動物貼紙、寫下祝福，再翻到背面填寫內容並下載 1500 × 1000 橫式 PNG。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setSelectedUid(null);
              setIsFlipped((prev) => !prev);
            }}
            className="mc-btn-secondary inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap px-4 py-2 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-milk-accent"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>{isFlipped ? '翻回正面' : '翻到背面'}</span>
          </button>

          <button
            type="button"
            onClick={handleDownload}
            disabled={isExporting}
            className="mc-btn inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap px-5 py-2 text-sm font-medium disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-milk-accent"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>
              {isExporting
                ? '輸出中…'
                : isFlipped
                  ? '下載背面 PNG'
                  : '下載正面 PNG'}
            </span>
          </button>
        </div>
      </div>

      {/* Export status toast (clean inline notice) */}
      {exportNotice && (
        <div
          role="status"
          aria-live="polite"
          className="mc-slot mt-4 flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-cocoa sm:text-sm"
        >
          <Check className="h-4 w-4 shrink-0 text-milk-accent" aria-hidden="true" />
          <span>{exportNotice}</span>
        </div>
      )}

      {/* 3D Flipping Postcard Canvas Stage (Exact 3:2 aspect matching 1500x1000) */}
      <div className="mt-6">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs text-cocoa-muted">
          <span>
            目前檢視：{isFlipped ? '背面（寫字與郵戳）' : '正面（拖曳調整貼紙）'}
          </span>
          <span className="tabular-nums">輸出尺寸：1500 × 1000 PNG</span>
        </div>

        <div className="postcard-scene mx-auto w-full max-w-[780px]">
          <div className={`postcard-card w-full ${isFlipped ? 'is-flipped' : ''}`}>
            {/* FRONT FACE */}
            <div className="postcard-face relative w-full overflow-hidden border-2 border-[#3c372e] shadow-[4px_4px_0_rgba(0,0,0,0.28)]">
              <canvas
                ref={frontCanvasRef}
                width={POSTCARD_WIDTH}
                height={POSTCARD_HEIGHT}
                aria-label="明信片正面預覽"
                className="block aspect-[3/2] w-full"
              />

              {/* Transparent DOM interactive overlay for dragging/selecting stickers (NEVER exported!) */}
              <div
                ref={overlayRef}
                onPointerDown={() => setSelectedUid(null)}
                className={`absolute inset-0 ${isFlipped ? 'pointer-events-none' : ''}`}
              >
                {stickers.map((sticker) => {
                  const isSelected = sticker.uid === selectedUid;
                  const leftPct = (sticker.x / POSTCARD_WIDTH) * 100;
                  const topPct = (sticker.y / POSTCARD_HEIGHT) * 100;
                  const widthPct = ((132 * sticker.scale) / POSTCARD_WIDTH) * 100;
                  const heightPct = ((132 * sticker.scale) / POSTCARD_HEIGHT) * 100;

                  return (
                    <div
                      key={sticker.uid}
                      role="button"
                      tabIndex={isFlipped ? -1 : 0}
                      aria-label={`調整貼紙 ${POSTCARD_STICKERS.find((s) => s.id === sticker.stickerId)?.label ?? ''}`}
                      onPointerDown={(e) => handleStickerPointerDown(e, sticker)}
                      onPointerMove={handleStickerPointerMove}
                      onPointerUp={handleStickerPointerEnd}
                      onPointerCancel={handleStickerPointerEnd}
                      onKeyDown={(e) => {
                        if (e.key === 'Delete' || e.key === 'Backspace') {
                          e.preventDefault();
                          handleDeleteSticker(sticker.uid);
                        } else if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedUid(sticker.uid);
                        }
                      }}
                      style={{
                        left: `${leftPct}%`,
                        top: `${topPct}%`,
                        width: `${widthPct}%`,
                        height: `${heightPct}%`,
                        transform: `translate(-50%, -50%) rotate(${sticker.rotation}deg)`,
                      }}
                      className={`absolute cursor-grab touch-none select-none active:cursor-grabbing ${
                        isSelected
                          ? 'border-2 border-dashed border-white shadow-[0_0_0_1px_rgba(0,0,0,0.65)]'
                          : 'hover:border hover:border-dashed hover:border-white/70'
                      }`}
                    >
                      {isSelected && (
                        <button
                          type="button"
                          aria-label="刪除此貼紙"
                          onPointerDown={(e) => e.stopPropagation()}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteSticker(sticker.uid);
                          }}
                          className="absolute -right-3 -top-3 flex h-7 w-7 items-center justify-center border border-[#3c372e] bg-[#d93829] text-xs font-bold text-white shadow"
                        >
                          ×
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* BACK FACE */}
            <div className="postcard-face postcard-back overflow-hidden border-2 border-[#3c372e] shadow-[4px_4px_0_rgba(0,0,0,0.28)]">
              <canvas
                ref={backCanvasRef}
                width={POSTCARD_WIDTH}
                height={POSTCARD_HEIGHT}
                aria-label="明信片背面預覽"
                className="block aspect-[3/2] w-full"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Selected Sticker Transform Controls (front only, never inside exported PNG) */}
      {!isFlipped && selectedSticker && (
        <div className="mc-slot mt-5 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
            <span className="text-sm font-medium text-cocoa">
              已選取貼紙：
              {POSTCARD_STICKERS.find((s) => s.id === selectedSticker.stickerId)
                ?.label ?? '貼紙'}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  updateSelectedSticker((s) => ({
                    ...s,
                    rotation: Math.max(-180, s.rotation - 15),
                  }))
                }
                aria-label="向左旋轉 15 度"
                className="mc-btn-secondary inline-flex min-h-[36px] items-center gap-1 px-2.5 text-xs"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>-15°</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  updateSelectedSticker((s) => ({
                    ...s,
                    rotation: Math.min(180, s.rotation + 15),
                  }))
                }
                aria-label="向右旋轉 15 度"
                className="mc-btn-secondary inline-flex min-h-[36px] items-center gap-1 px-2.5 text-xs"
              >
                <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>+15°</span>
              </button>
              <button
                type="button"
                onClick={() => handleDeleteSticker(selectedSticker.uid)}
                className="mc-btn-secondary inline-flex min-h-[36px] items-center gap-1 px-3 text-xs text-[#b82520] dark:text-[#ff8a80]"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>刪除</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5 text-xs text-cocoa-muted">
              <span className="flex justify-between">
                <span>縮放大小</span>
                <span className="tabular-nums">
                  {Math.round(selectedSticker.scale * 100)}%
                </span>
              </span>
              <input
                type="range"
                min={0.5}
                max={2}
                step={0.05}
                value={selectedSticker.scale}
                onChange={(e) =>
                  updateSelectedSticker((s) => ({
                    ...s,
                    scale: Number(e.target.value),
                  }))
                }
                className="h-2 w-full cursor-pointer accent-milk-accent"
              />
            </label>

            <label className="flex flex-col gap-1.5 text-xs text-cocoa-muted">
              <span className="flex justify-between">
                <span>旋轉角度</span>
                <span className="tabular-nums">{selectedSticker.rotation}°</span>
              </span>
              <input
                type="range"
                min={-180}
                max={180}
                step={1}
                value={selectedSticker.rotation}
                onChange={(e) =>
                  updateSelectedSticker((s) => ({
                    ...s,
                    rotation: Number(e.target.value),
                  }))
                }
                className="h-2 w-full cursor-pointer accent-milk-accent"
              />
            </label>
          </div>
        </div>
      )}

      {/* SETTINGS PANEL (switches cleanly between Front & Back tools) */}
      {!isFlipped ? (
        <div className="mt-7 grid grid-cols-1 gap-7 lg:grid-cols-12">
          {/* Left column: Backgrounds + Blessing */}
          <div className="space-y-6 lg:col-span-7">
            {/* Background Picker */}
            <div>
              <h4 className="mb-3 text-sm font-semibold text-cocoa">
                1. 選擇背景場景
              </h4>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {POSTCARD_BACKGROUNDS.map((bg) => {
                  const active = backgroundId === bg.id;
                  return (
                    <button
                      key={bg.id}
                      type="button"
                      onClick={() => setBackgroundId(bg.id)}
                      aria-pressed={active}
                      className={`group overflow-hidden border-2 p-1 text-left transition-colors ${
                        active
                          ? 'border-milk-accent bg-milk-soft shadow-[2px_2px_0_rgba(0,0,0,0.2)]'
                          : 'border-milk-border bg-milk-surface hover:border-milk-accent/70'
                      }`}
                    >
                      <BackgroundThumb backgroundId={bg.id} />
                      <span className="mt-1 block truncate px-0.5 text-center text-xs font-medium text-cocoa">
                        {bg.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Blessing Text, Sample Blessings, Font & Color */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="postcard-blessing-input"
                  className="text-sm font-semibold text-cocoa"
                >
                  2. 正面祝福文字
                </label>
                <span className="text-xs tabular-nums text-cocoa-muted">
                  {blessingCount} / {MAX_BLESSING_LENGTH} 字
                </span>
              </div>

              <textarea
                id="postcard-blessing-input"
                rows={2}
                value={blessing}
                onChange={(e) =>
                  setBlessing(
                    clampTextByGraphemes(e.target.value, MAX_BLESSING_LENGTH),
                  )
                }
                placeholder="輸入想寫在正面的新年祝福（支援 emoji）…"
                className="mc-slot w-full resize-none px-3.5 py-2.5 text-sm text-cocoa placeholder:text-cocoa-muted/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-milk-accent"
              />

              {/* 3 Sample blessings */}
              <div>
                <p className="mb-2 text-xs text-cocoa-muted">
                  範例祝福（點一下直接帶入）：
                </p>
                <div className="flex flex-col gap-2">
                  {SAMPLE_BLESSINGS.map((sample, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() =>
                        setBlessing(
                          clampTextByGraphemes(sample, MAX_BLESSING_LENGTH),
                        )
                      }
                      className="mc-btn-secondary px-3 py-2 text-left text-xs leading-[1.6] text-cocoa hover:text-cocoa"
                    >
                      {sample}
                    </button>
                  ))}
                </div>
              </div>

              {/* 3 Fonts & 4 Colors */}
              <div className="grid grid-cols-1 gap-4 pt-1 sm:grid-cols-2">
                <div>
                  <p className="mb-2 text-xs font-medium text-cocoa-muted">
                    字體（3 種）
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {BLESSING_FONTS.map((f) => {
                      const active = fontId === f.id;
                      return (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setFontId(f.id)}
                          aria-pressed={active}
                          style={{fontFamily: f.family}}
                          className={`min-h-[38px] px-3 text-xs font-medium ${
                            active ? 'mc-btn' : 'mc-btn-secondary'
                          }`}
                        >
                          {f.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <p className="mb-2 text-xs font-medium text-cocoa-muted">
                    文字顏色（4 種）
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {BLESSING_COLORS.map((c) => {
                      const active = colorId === c.id;
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => setColorId(c.id)}
                          aria-pressed={active}
                          aria-label={c.label}
                          title={c.label}
                          className={`inline-flex min-h-[38px] items-center gap-1.5 px-2.5 text-xs ${
                            active ? 'mc-btn' : 'mc-btn-secondary'
                          }`}
                        >
                          <span
                            className="inline-block h-3.5 w-3.5 border border-black/45"
                            style={{backgroundColor: c.value}}
                            aria-hidden="true"
                          />
                          <span>{c.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right column: Sticker Toolbox */}
          <div className="lg:col-span-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-sm font-semibold text-cocoa">
                3. 加入貼紙
              </h4>
              <div className="flex items-center gap-2">
                <span className="text-xs tabular-nums text-cocoa-muted">
                  已貼 {stickers.length} / {MAX_STICKERS} 張
                </span>
                {stickers.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setStickers([]);
                      setSelectedUid(null);
                    }}
                    className="mc-btn-secondary px-2.5 py-1 text-xs"
                  >
                    清空
                  </button>
                )}
              </div>
            </div>

            <div className="mt-3 flex gap-2">
              {(
                [
                  ['all', '全部'],
                  ['newyear', '節慶'],
                  ['minecraft', '麥塊動物'],
                ] as const
              ).map(([tab, label]) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setStickerTab(tab)}
                  aria-pressed={stickerTab === tab}
                  className={`min-h-[36px] px-3 text-xs font-medium ${
                    stickerTab === tab ? 'mc-btn' : 'mc-btn-secondary'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-3">
              {visibleStickers.map((st) => {
                const disabled = stickers.length >= MAX_STICKERS;
                return (
                  <button
                    key={st.id}
                    type="button"
                    disabled={disabled}
                    onClick={() => handleAddSticker(st.id)}
                    className="mc-slot flex flex-col items-center justify-center gap-1 p-2 transition-colors hover:border-milk-accent disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <StickerThumb stickerId={st.id} />
                    <span className="text-xs text-cocoa">{st.label}</span>
                  </button>
                );
              })}
            </div>

            <p className="mt-3 text-xs leading-[1.65] text-cocoa-muted">
              點選貼紙就能放到明信片上；直接用滑鼠或手指拖曳移動，點選後可縮放、旋轉與刪除。
            </p>
          </div>
        </div>
      ) : (
        /* BACK FACE EDITOR */
        <div className="mt-7 grid grid-cols-1 gap-6 md:grid-cols-12">
          <div className="md:col-span-7">
            <div className="mb-2 flex items-center justify-between">
              <label
                htmlFor="postcard-back-message"
                className="text-sm font-semibold text-cocoa"
              >
                背面左側內容
              </label>
              <span className="text-xs tabular-nums text-cocoa-muted">
                {backMessageCount} / {MAX_BACK_MESSAGE_LENGTH} 字
              </span>
            </div>
            <textarea
              id="postcard-back-message"
              rows={5}
              value={backMessage}
              onChange={(e) =>
                setBackMessage(
                  clampTextByGraphemes(e.target.value, MAX_BACK_MESSAGE_LENGTH),
                )
              }
              placeholder="寫下想寄給自己或朋友的話（最多 120 字，自動換行，支援 emoji）…"
              className="mc-slot w-full resize-none px-3.5 py-2.5 text-sm leading-[1.7] text-cocoa placeholder:text-cocoa-muted/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-milk-accent"
            />
          </div>

          <div className="flex flex-col justify-between gap-4 md:col-span-5">
            <div>
              <div className="mb-2 flex items-center justify-between">
                <label
                  htmlFor="postcard-recipient"
                  className="text-sm font-semibold text-cocoa"
                >
                  右側收件人
                </label>
                <span className="text-xs tabular-nums text-cocoa-muted">
                  {recipientCount} / {MAX_RECIPIENT_LENGTH} 字
                </span>
              </div>
              <input
                id="postcard-recipient"
                type="text"
                value={recipient}
                onChange={(e) =>
                  setRecipient(
                    clampTextByGraphemes(e.target.value, MAX_RECIPIENT_LENGTH),
                  )
                }
                placeholder="例如：親愛的夥伴"
                className="mc-slot w-full px-3.5 py-2.5 text-sm text-cocoa placeholder:text-cocoa-muted/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-milk-accent"
              />
            </div>

            <div>
              <p className="mb-2 text-xs font-medium text-cocoa-muted">
                文字字體
              </p>
              <div className="flex flex-wrap gap-2">
                {BLESSING_FONTS.map((f) => {
                  const active = fontId === f.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setFontId(f.id)}
                      aria-pressed={active}
                      style={{fontFamily: f.family}}
                      className={`min-h-[38px] px-3 text-xs font-medium ${
                        active ? 'mc-btn' : 'mc-btn-secondary'
                      }`}
                    >
                      {f.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mc-slot p-3 text-xs leading-[1.65] text-cocoa-muted">
              明信片右側已蓋上專屬 2027 新年郵票與「2027.01.01」郵戳，所有影像都在你的瀏覽器內直接產生與下載，不會上傳到任何伺服器。
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
