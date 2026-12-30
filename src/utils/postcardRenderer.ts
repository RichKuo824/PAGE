import {
  BLESSING_COLORS,
  BLESSING_FONTS,
  POSTCARD_HEIGHT,
  POSTCARD_WIDTH,
  splitGraphemes,
  type PostcardBackState,
  type PostcardFrontState,
} from '../data/postcardData';
import {drawPostcardBackground} from './postcardBackgrounds';
import {drawStickerArtwork} from './postcardStickers';

export async function ensurePostcardFontsLoaded(): Promise<void> {
  if (typeof document === 'undefined' || !('fonts' in document)) return;
  try {
    await Promise.allSettled([
      document.fonts.load('700 56px "DotGothic16"'),
      document.fonts.load('700 56px "Noto Serif TC"'),
      document.fonts.load('700 56px "Noto Sans TC"'),
      document.fonts.load('400 32px "DotGothic16"'),
      document.fonts.load('400 32px "Noto Serif TC"'),
      document.fonts.load('400 32px "Noto Sans TC"'),
    ]);
    await document.fonts.ready;
  } catch {
    // Proceed gracefully if browser restricts font loading API
  }
}

/**
 * Wraps text into lines using grapheme clusters so CJK & emoji never break mid-character.
 */
export function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines?: number,
): string[] {
  const paragraphs = text.replace(/\r\n/g, '\n').split('\n');
  const lines: string[] = [];

  for (const para of paragraphs) {
    if (para.length === 0) {
      lines.push('');
      continue;
    }

    const units = splitGraphemes(para);
    let current = '';

    for (const unit of units) {
      const candidate = current + unit;
      if (ctx.measureText(candidate).width > maxWidth && current.length > 0) {
        lines.push(current);
        current = unit;
      } else {
        current = candidate;
      }
    }
    if (current.length > 0) {
      lines.push(current);
    }
  }

  if (maxLines && lines.length > maxLines) {
    return lines.slice(0, maxLines);
  }
  return lines;
}

export function drawPostcardFront(
  ctx: CanvasRenderingContext2D,
  state: PostcardFrontState,
) {
  ctx.save();
  ctx.clearRect(0, 0, POSTCARD_WIDTH, POSTCARD_HEIGHT);

  // 1. Background scene
  drawPostcardBackground(ctx, state.backgroundId);

  // 2. Subtle dark vignette at bottom to ensure blessing readability on all scenes
  const vignette = ctx.createLinearGradient(0, POSTCARD_HEIGHT * 0.56, 0, POSTCARD_HEIGHT);
  vignette.addColorStop(0, 'rgba(10, 12, 22, 0)');
  vignette.addColorStop(1, 'rgba(10, 12, 22, 0.5)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, POSTCARD_HEIGHT * 0.56, POSTCARD_WIDTH, POSTCARD_HEIGHT * 0.44);

  // 3. Delicate classic cream outer postcard border
  ctx.strokeStyle = 'rgba(255, 250, 240, 0.55)';
  ctx.lineWidth = 5;
  ctx.strokeRect(26, 26, POSTCARD_WIDTH - 52, POSTCARD_HEIGHT - 52);

  // Small crisp year corner badge on front (subtle printed mark)
  ctx.save();
  ctx.fillStyle = 'rgba(255, 250, 240, 0.9)';
  ctx.font = '700 26px "DotGothic16", "Noto Sans TC", sans-serif';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'top';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
  ctx.shadowBlur = 8;
  ctx.fillText('2027 · HAPPY NEW YEAR', POSTCARD_WIDTH - 56, 52);
  ctx.restore();

  // 4. Stickers
  for (const sticker of state.stickers) {
    ctx.save();
    ctx.translate(sticker.x, sticker.y);
    ctx.rotate((sticker.rotation * Math.PI) / 180);
    ctx.scale(sticker.scale, sticker.scale);
    drawStickerArtwork(ctx, sticker.stickerId);
    ctx.restore();
  }

  // 5. Blessing text (auto-wrapped CJK + emoji)
  const trimmed = state.blessing.trim();
  if (trimmed.length > 0) {
    const fontOpt =
      BLESSING_FONTS.find((f) => f.id === state.fontId) ?? BLESSING_FONTS[0];
    const colorOpt =
      BLESSING_COLORS.find((c) => c.id === state.colorId) ?? BLESSING_COLORS[0];

    const fontSize = trimmed.length > 26 ? 50 : trimmed.length > 16 ? 58 : 66;
    const lineHeight = fontSize * 1.38;
    const maxWidth = POSTCARD_WIDTH - 190;

    ctx.save();
    ctx.font = `700 ${fontSize}px ${fontOpt.canvasFamily}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const lines = wrapTextLines(ctx, state.blessing, maxWidth, 3);
    const totalHeight = lines.length * lineHeight;
    const centerY = POSTCARD_HEIGHT - 125 - totalHeight / 2 + lineHeight / 2;

    // Soft translucent backing strip only behind text block for legibility
    let widest = 0;
    for (const line of lines) {
      widest = Math.max(widest, ctx.measureText(line).width);
    }
    const padX = 44;
    const padY = 24;
    const boxW = Math.min(POSTCARD_WIDTH - 120, widest + padX * 2);
    const boxH = totalHeight + padY * 2;
    const boxX = POSTCARD_WIDTH / 2 - boxW / 2;
    const boxY = centerY - lineHeight / 2 - padY;

    ctx.fillStyle = 'rgba(12, 14, 24, 0.36)';
    ctx.fillRect(boxX, boxY, boxW, boxH);
    ctx.strokeStyle = 'rgba(255, 250, 240, 0.25)';
    ctx.lineWidth = 2;
    ctx.strokeRect(boxX, boxY, boxW, boxH);

    lines.forEach((line, idx) => {
      const y = centerY + idx * lineHeight;
      ctx.lineWidth = 8;
      ctx.lineJoin = 'round';
      ctx.strokeStyle = colorOpt.stroke;
      ctx.strokeText(line, POSTCARD_WIDTH / 2, y);
      ctx.fillStyle = colorOpt.value;
      ctx.fillText(line, POSTCARD_WIDTH / 2, y);
    });
    ctx.restore();
  }

  ctx.restore();
}

function drawPostageStamp(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 186;
  const h = 216;
  ctx.save();
  ctx.translate(x, y);

  // Subtle shadow
  ctx.fillStyle = 'rgba(60, 40, 20, 0.14)';
  ctx.fillRect(6, 8, w, h);

  // Perforated stamp white paper backing
  ctx.fillStyle = '#fffdf7';
  ctx.fillRect(0, 0, w, h);

  // Cutout scallops around perimeter
  ctx.fillStyle = '#f9f2e1';
  const step = 16;
  for (let px = 8; px <= w - 8; px += step) {
    ctx.beginPath();
    ctx.arc(px, 0, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(px, h, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let py = 8; py <= h - 8; py += step) {
    ctx.beginPath();
    ctx.arc(0, py, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(w, py, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Inner red/gold Minecraft New Year artwork box
  const inner = 14;
  const grad = ctx.createLinearGradient(inner, inner, inner, h - inner);
  grad.addColorStop(0, '#1e2752');
  grad.addColorStop(0.65, '#473061');
  grad.addColorStop(1, '#8c3b32');
  ctx.fillStyle = grad;
  ctx.fillRect(inner, inner, w - inner * 2, h - inner * 2);

  // Tiny voxel lantern inside stamp
  ctx.fillStyle = '#ffd666';
  ctx.fillRect(w / 2 - 22, 68, 44, 48);
  ctx.fillStyle = '#fff6c4';
  ctx.fillRect(w / 2 - 12, 78, 24, 28);
  ctx.fillStyle = '#3b2416';
  ctx.fillRect(w / 2 - 26, 60, 52, 8);
  ctx.fillRect(w / 2 - 26, 116, 52, 8);
  ctx.fillRect(w / 2 - 2, 42, 4, 18);

  // Pixel spark stars
  ctx.fillStyle = '#ffe58f';
  ctx.fillRect(36, 44, 8, 8);
  ctx.fillRect(140, 52, 8, 8);
  ctx.fillRect(132, 118, 6, 6);
  ctx.fillRect(42, 126, 6, 6);

  // Stamp text
  ctx.fillStyle = '#fff7e0';
  ctx.font = '700 26px "DotGothic16", "Noto Sans TC", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('2027', w / 2, 158);
  ctx.font = '700 18px "Noto Sans TC", sans-serif';
  ctx.fillStyle = '#ffe082';
  ctx.fillText('新年郵票 · 10元', w / 2, 184);

  ctx.restore();
}

function drawPostmark(ctx: CanvasRenderingContext2D, cx: number, cy: number) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.14);
  ctx.globalAlpha = 0.72;
  ctx.strokeStyle = '#9e2f26';
  ctx.fillStyle = '#9e2f26';

  // Wavy cancellation lines stretching left
  ctx.lineWidth = 3;
  for (let i = -2; i <= 2; i++) {
    const oy = i * 16;
    ctx.beginPath();
    ctx.moveTo(-210, oy);
    ctx.bezierCurveTo(-175, oy - 10, -145, oy + 10, -110, oy);
    ctx.bezierCurveTo(-96, oy - 4, -88, oy - 2, -84, oy);
    ctx.stroke();
  }

  // Concentric circular stamp
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, 78, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 66, 0, Math.PI * 2);
  ctx.stroke();

  // Horizontal date band lines
  ctx.beginPath();
  ctx.moveTo(-66, -18);
  ctx.lineTo(66, -18);
  ctx.moveTo(-66, 18);
  ctx.lineTo(66, 18);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 18px "Noto Sans TC", sans-serif';
  ctx.fillText('跨年紀念', 0, -38);
  ctx.font = '700 22px "DotGothic16", "Noto Sans TC", sans-serif';
  ctx.fillText('2027.01.01', 0, 1);
  ctx.font = '700 16px "Noto Sans TC", sans-serif';
  ctx.fillText('TAIPEI', 0, 38);

  ctx.restore();
}

export function drawPostcardBack(
  ctx: CanvasRenderingContext2D,
  state: PostcardBackState,
) {
  ctx.save();
  ctx.clearRect(0, 0, POSTCARD_WIDTH, POSTCARD_HEIGHT);

  // Warm cream cotton postcard stock
  ctx.fillStyle = '#f9f2e1';
  ctx.fillRect(0, 0, POSTCARD_WIDTH, POSTCARD_HEIGHT);

  // Subtle paper speckle border frame
  ctx.strokeStyle = '#c8b698';
  ctx.lineWidth = 4;
  ctx.strokeRect(36, 36, POSTCARD_WIDTH - 72, POSTCARD_HEIGHT - 72);

  // Inner corner grass/gold Minecraft accents
  ctx.fillStyle = '#9c2f24';
  const cSize = 18;
  ctx.fillRect(36, 36, cSize, cSize);
  ctx.fillRect(POSTCARD_WIDTH - 36 - cSize, 36, cSize, cSize);
  ctx.fillRect(36, POSTCARD_HEIGHT - 36 - cSize, cSize, cSize);
  ctx.fillRect(POSTCARD_WIDTH - 36 - cSize, POSTCARD_HEIGHT - 36 - cSize, cSize, cSize);

  // Center header
  ctx.fillStyle = '#5c4632';
  ctx.font = '700 32px "DotGothic16", "Noto Serif TC", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText('POST CARD · 新年明信片', POSTCARD_WIDTH / 2, 72);

  // Vertical divider line
  ctx.strokeStyle = '#bfa988';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(820, 152);
  ctx.lineTo(820, 908);
  ctx.stroke();

  // ---- LEFT SIDE: Message area ----
  ctx.fillStyle = '#7d634a';
  ctx.font = '600 22px "Noto Sans TC", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('想說的話：', 84, 156);

  // Faint ruled lines on the left side
  const msgStartY = 232;
  const msgLineHeight = 68;
  const msgLeft = 84;
  const msgWidth = 688;
  ctx.strokeStyle = 'rgba(181, 158, 126, 0.42)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    const ly = msgStartY + i * msgLineHeight + 40;
    ctx.beginPath();
    ctx.moveTo(msgLeft, ly);
    ctx.lineTo(msgLeft + msgWidth, ly);
    ctx.stroke();
  }

  const fontOpt =
    BLESSING_FONTS.find((f) => f.id === state.fontId) ?? BLESSING_FONTS[0];
  if (state.message.trim().length > 0) {
    ctx.save();
    ctx.fillStyle = '#2b1f16';
    ctx.font = `500 32px ${fontOpt.canvasFamily}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    const lines = wrapTextLines(ctx, state.message, msgWidth - 12, 9);
    lines.forEach((line, idx) => {
      ctx.fillText(line, msgLeft + 6, msgStartY + idx * msgLineHeight + 30);
    });
    ctx.restore();
  }

  // ---- RIGHT SIDE: Stamp, 2027.01.01 Postmark, Recipient ----
  drawPostageStamp(ctx, 1228, 132);
  drawPostmark(ctx, 1172, 272);

  // Recipient block
  const recLeft = 882;
  const recWidth = 532;
  ctx.fillStyle = '#7d634a';
  ctx.font = '600 22px "Noto Sans TC", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('收件人 / TO', recLeft, 480);

  // Ruled recipient lines
  ctx.strokeStyle = '#9e8564';
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 3; i++) {
    const y = 590 + i * 86;
    ctx.beginPath();
    ctx.moveTo(recLeft, y);
    ctx.lineTo(recLeft + recWidth, y);
    ctx.stroke();
  }

  if (state.recipient.trim().length > 0) {
    ctx.save();
    ctx.fillStyle = '#2b1f16';
    ctx.font = `700 40px ${fontOpt.canvasFamily}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    const recLines = wrapTextLines(ctx, state.recipient, recWidth - 12, 2);
    recLines.forEach((line, idx) => {
      ctx.fillText(line, recLeft + 6, 578 + idx * 86);
    });
    ctx.restore();
  }

  // Subtle decorative seal mark bottom right
  ctx.fillStyle = '#8f7559';
  ctx.font = '500 20px "DotGothic16", "Noto Sans TC", sans-serif';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'bottom';
  ctx.fillText('2027 NEW YEAR POSTCARD · MADE WITH ♥', POSTCARD_WIDTH - 84, POSTCARD_HEIGHT - 74);

  // Footer note on left bottom
  ctx.textAlign = 'left';
  ctx.fillText('新年平安 · 萬事順心', 84, POSTCARD_HEIGHT - 74);

  ctx.restore();
}

export async function renderAndDownloadPostcard(
  side: 'front' | 'back',
  frontState: PostcardFrontState,
  backState: PostcardBackState,
): Promise<boolean> {
  await ensurePostcardFontsLoaded();

  const canvas = document.createElement('canvas');
  canvas.width = POSTCARD_WIDTH;
  canvas.height = POSTCARD_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;

  if (side === 'front') {
    drawPostcardFront(ctx, frontState);
  } else {
    drawPostcardBack(ctx, backState);
  }

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/png'),
  );
  if (!blob) return false;

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download =
    side === 'front' ? '2027-newyear-postcard-front.png' : '2027-newyear-postcard-back.png';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
}
