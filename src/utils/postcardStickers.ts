import type {StickerId} from '../data/postcardData';

/**
 * Draws a sticker centered at (0, 0) in a nominal ~140x140 bounding box.
 */
export function drawStickerArtwork(
  ctx: CanvasRenderingContext2D,
  stickerId: StickerId,
) {
  ctx.save();
  switch (stickerId) {
    case 'red-envelope': {
      // Soft drop shadow
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.fillRect(-40, -52, 88, 114);
      // Red body
      ctx.fillStyle = '#d12f28';
      ctx.strokeStyle = '#6e1612';
      ctx.lineWidth = 4;
      ctx.fillRect(-44, -56, 88, 112);
      ctx.strokeRect(-44, -56, 88, 112);
      // Inner gold border
      ctx.strokeStyle = '#f5ca56';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(-37, -49, 74, 98);
      // Flap
      ctx.fillStyle = '#b82520';
      ctx.beginPath();
      ctx.moveTo(-44, -56);
      ctx.lineTo(0, -14);
      ctx.lineTo(44, -56);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#f5ca56';
      ctx.stroke();
      // Gold seal circle
      ctx.fillStyle = '#f5ca56';
      ctx.beginPath();
      ctx.arc(0, -12, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#b87d14';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#a31d18';
      ctx.font = '700 24px "Noto Serif TC", serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('福', 0, -10);
      break;
    }

    case 'firecracker': {
      // Gold string
      ctx.strokeStyle = '#d9a42e';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, -60);
      ctx.lineTo(0, 56);
      ctx.stroke();
      // Pairs of angled red crackers
      const rows = [-34, -14, 6, 26];
      rows.forEach((y, idx) => {
        const dir = idx % 2 === 0 ? -1 : 1;
        ctx.save();
        ctx.translate(dir * 18, y);
        ctx.rotate(dir * -0.45);
        ctx.fillStyle = '#d93129';
        ctx.strokeStyle = '#5e1410';
        ctx.lineWidth = 3;
        ctx.fillRect(-20, -9, 40, 18);
        ctx.strokeRect(-20, -9, 40, 18);
        ctx.fillStyle = '#f7cf5c';
        ctx.fillRect(-10, -9, 6, 18);
        ctx.fillRect(6, -9, 6, 18);
        ctx.restore();
      });
      // Spark at bottom
      ctx.fillStyle = '#ffe97d';
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI * 2 * i) / 6;
        ctx.beginPath();
        ctx.moveTo(0, 56);
        ctx.lineTo(Math.cos(a) * 16, 56 + Math.sin(a) * 16);
        ctx.lineTo(Math.cos(a + 0.35) * 6, 56 + Math.sin(a + 0.35) * 6);
        ctx.closePath();
        ctx.fill();
      }
      break;
    }

    case 'lantern': {
      // Glow halo
      const glow = ctx.createRadialGradient(0, -4, 10, 0, -4, 68);
      glow.addColorStop(0, 'rgba(255, 200, 92, 0.55)');
      glow.addColorStop(1, 'rgba(255, 200, 92, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, -4, 68, 0, Math.PI * 2);
      ctx.fill();
      // Top string
      ctx.strokeStyle = '#f5ca56';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, -64);
      ctx.lineTo(0, -42);
      ctx.stroke();
      // Tassels
      ctx.strokeStyle = '#e8b030';
      ctx.lineWidth = 4;
      for (const tx of [-8, 0, 8]) {
        ctx.beginPath();
        ctx.moveTo(tx, 34);
        ctx.lineTo(tx * 1.15, 62);
        ctx.stroke();
      }
      // Body
      ctx.fillStyle = '#d93226';
      ctx.strokeStyle = '#691712';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.ellipse(0, -4, 42, 34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Vertical ribs
      ctx.strokeStyle = '#f5b841';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, -4, 18, 34, 0, 0, Math.PI * 2);
      ctx.stroke();
      // Top & bottom caps
      ctx.fillStyle = '#f0be43';
      ctx.strokeStyle = '#6e4c0e';
      ctx.lineWidth = 3;
      ctx.fillRect(-18, -42, 36, 10);
      ctx.strokeRect(-18, -42, 36, 10);
      ctx.fillRect(-18, 24, 36, 10);
      ctx.strokeRect(-18, 24, 36, 10);
      break;
    }

    case 'star': {
      ctx.fillStyle = '#ffd94a';
      ctx.strokeStyle = '#8c5d08';
      ctx.lineWidth = 4;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? 54 : 24;
        const a = -Math.PI / 2 + (Math.PI * i) / 5;
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Gloss
      ctx.fillStyle = '#fff9d6';
      ctx.beginPath();
      ctx.arc(-10, -12, 8, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'heart': {
      ctx.fillStyle = '#f04b5e';
      ctx.strokeStyle = '#751825';
      ctx.lineWidth = 4;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 46);
      ctx.bezierCurveTo(-56, 10, -56, -44, -22, -46);
      ctx.bezierCurveTo(-6, -48, 0, -32, 0, -24);
      ctx.bezierCurveTo(0, -32, 6, -48, 22, -46);
      ctx.bezierCurveTo(56, -44, 56, 10, 0, 46);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Highlight
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.beginPath();
      ctx.ellipse(-20, -20, 8, 12, -0.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'firework': {
      const colors = ['#ffe066', '#ff6e7f', '#7ef0ff', '#9dff96', '#d6a4ff'];
      for (let i = 0; i < 12; i++) {
        const a = (Math.PI * 2 * i) / 12;
        const len = i % 2 === 0 ? 54 : 36;
        ctx.strokeStyle = colors[i % colors.length];
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 10, Math.sin(a) * 10);
        ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
        ctx.stroke();
        ctx.fillStyle = '#fffef0';
        ctx.beginPath();
        ctx.arc(Math.cos(a) * len, Math.sin(a) * len, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    default: {
      drawMinecraftAnimalSticker(ctx, stickerId);
      break;
    }
  }
  ctx.restore();
}

function drawPx(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
) {
  const unit = 6.5;
  ctx.fillStyle = color;
  ctx.fillRect((x - 8) * unit, (y - 8) * unit, w * unit, h * unit);
}

function drawMinecraftAnimalSticker(
  ctx: CanvasRenderingContext2D,
  stickerId: StickerId,
) {
  // Subtle crisp outline halo behind voxel face so animals pop on dark & bright backgrounds
  ctx.save();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.fillRect(-46, -46, 92, 92);
  ctx.strokeStyle = '#241e18';
  ctx.lineWidth = 4;
  ctx.strokeRect(-46, -46, 92, 92);
  ctx.restore();

  switch (stickerId) {
    case 'mc-axolotl':
      drawPx(ctx, 0, 3, 3, 2, '#E86FA2');
      drawPx(ctx, 0, 6, 3, 2, '#E86FA2');
      drawPx(ctx, 13, 3, 3, 2, '#E86FA2');
      drawPx(ctx, 13, 6, 3, 2, '#E86FA2');
      drawPx(ctx, 5, 1, 6, 2, '#E86FA2');
      drawPx(ctx, 3, 3, 10, 10, '#F9B4CE');
      drawPx(ctx, 4, 4, 8, 8, '#FBC6DB');
      drawPx(ctx, 5, 7, 2, 2, '#2A1D2B');
      drawPx(ctx, 9, 7, 2, 2, '#2A1D2B');
      drawPx(ctx, 6, 10, 4, 1, '#D96B96');
      break;
    case 'mc-bee':
      drawPx(ctx, 2, 3, 12, 10, '#F2C138');
      drawPx(ctx, 2, 10, 12, 2, '#3D2B1F');
      drawPx(ctx, 2, 5, 3, 3, '#292420');
      drawPx(ctx, 11, 5, 3, 3, '#292420');
      drawPx(ctx, 3, 5, 2, 2, '#46C1E3');
      drawPx(ctx, 11, 5, 2, 2, '#46C1E3');
      drawPx(ctx, 4, 1, 2, 2, '#3D2B1F');
      drawPx(ctx, 10, 1, 2, 2, '#3D2B1F');
      drawPx(ctx, 6, 11, 4, 2, '#F2C138');
      break;
    case 'mc-panda':
      drawPx(ctx, 1, 1, 4, 4, '#242424');
      drawPx(ctx, 11, 1, 4, 4, '#242424');
      drawPx(ctx, 2, 3, 12, 11, '#F2F2ED');
      drawPx(ctx, 3, 6, 4, 4, '#242424');
      drawPx(ctx, 9, 6, 4, 4, '#242424');
      drawPx(ctx, 5, 7, 1, 2, '#FFFFFF');
      drawPx(ctx, 10, 7, 1, 2, '#FFFFFF');
      drawPx(ctx, 7, 10, 2, 2, '#242424');
      drawPx(ctx, 6, 12, 4, 1, '#3D3D3D');
      break;
    case 'mc-fox':
      drawPx(ctx, 2, 1, 3, 3, '#423127');
      drawPx(ctx, 11, 1, 3, 3, '#423127');
      drawPx(ctx, 2, 4, 12, 9, '#D96E2B');
      drawPx(ctx, 2, 9, 5, 4, '#F5EFE6');
      drawPx(ctx, 9, 9, 5, 4, '#F5EFE6');
      drawPx(ctx, 4, 7, 2, 2, '#1F1916');
      drawPx(ctx, 10, 7, 2, 2, '#1F1916');
      drawPx(ctx, 7, 10, 2, 2, '#2B211C');
      break;
    case 'mc-cat':
      drawPx(ctx, 2, 2, 3, 3, '#E39D46');
      drawPx(ctx, 11, 2, 3, 3, '#E39D46');
      drawPx(ctx, 2, 4, 12, 10, '#F0B15D');
      drawPx(ctx, 2, 4, 4, 4, '#E39D46');
      drawPx(ctx, 4, 8, 2, 2, '#2D8C4E');
      drawPx(ctx, 10, 8, 2, 2, '#2D8C4E');
      drawPx(ctx, 6, 10, 4, 3, '#FAF0DC');
      drawPx(ctx, 7, 10, 2, 1, '#D97E82');
      break;
    case 'mc-wolf':
      drawPx(ctx, 2, 1, 3, 3, '#CFCBC4');
      drawPx(ctx, 11, 1, 3, 3, '#CFCBC4');
      drawPx(ctx, 2, 4, 12, 10, '#DCD9D2');
      drawPx(ctx, 3, 4, 10, 4, '#C4BFB6');
      drawPx(ctx, 4, 7, 2, 2, '#1E1E1E');
      drawPx(ctx, 10, 7, 2, 2, '#1E1E1E');
      drawPx(ctx, 5, 9, 6, 5, '#F0EDE7');
      drawPx(ctx, 7, 10, 2, 2, '#242424');
      drawPx(ctx, 4, 13, 8, 2, '#C93B2E');
      break;
    case 'mc-allay':
      drawPx(ctx, 1, 5, 2, 4, '#A6F5FF');
      drawPx(ctx, 13, 5, 2, 4, '#A6F5FF');
      drawPx(ctx, 3, 2, 10, 11, '#4EC6ED');
      drawPx(ctx, 4, 3, 8, 9, '#7CE0FC');
      drawPx(ctx, 5, 6, 2, 4, '#E8FFFF');
      drawPx(ctx, 9, 6, 2, 4, '#E8FFFF');
      drawPx(ctx, 5, 1, 6, 2, '#2A9BC4');
      break;
    case 'mc-sheep':
      drawPx(ctx, 1, 1, 14, 14, '#F5F4EE');
      drawPx(ctx, 2, 2, 12, 3, '#E8E6DC');
      drawPx(ctx, 3, 5, 10, 9, '#D8B499');
      drawPx(ctx, 3, 6, 2, 2, '#1F1B18');
      drawPx(ctx, 4, 6, 1, 2, '#FFFFFF');
      drawPx(ctx, 11, 6, 2, 2, '#1F1B18');
      drawPx(ctx, 11, 6, 1, 2, '#FFFFFF');
      drawPx(ctx, 6, 10, 4, 2, '#ECA7A3');
      break;
  }
}
