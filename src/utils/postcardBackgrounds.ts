import {
  POSTCARD_HEIGHT,
  POSTCARD_WIDTH,
  type BackgroundId,
} from '../data/postcardData';

// Deterministic pseudo-random generator so preview and exported PNG match identically.
function makeRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function drawStarField(
  ctx: CanvasRenderingContext2D,
  count: number,
  seed: number,
  maxY = POSTCARD_HEIGHT * 0.72,
  color = '#fff8dc',
) {
  const rng = makeRng(seed);
  for (let i = 0; i < count; i++) {
    const x = rng() * POSTCARD_WIDTH;
    const y = rng() * maxY;
    const r = 1.2 + rng() * 2.8;
    const alpha = 0.35 + rng() * 0.65;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    if (r > 3.1) {
      ctx.globalAlpha = alpha * 0.55;
      ctx.fillRect(x - r * 2.2, y - 0.7, r * 4.4, 1.4);
      ctx.fillRect(x - 0.7, y - r * 2.2, 1.4, r * 4.4);
    }
    ctx.restore();
  }
}

function drawFireworkBurst(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  colors: string[],
  rays: number,
  seed: number,
) {
  const rng = makeRng(seed);
  // Soft radial glow
  const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, radius * 1.15);
  glow.addColorStop(0, `${colors[0]}55`);
  glow.addColorStop(0.5, `${colors[colors.length - 1]}22`);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 1.15, 0, Math.PI * 2);
  ctx.fill();

  for (let i = 0; i < rays; i++) {
    const angle = (Math.PI * 2 * i) / rays + (rng() - 0.5) * 0.08;
    const len = radius * (0.68 + rng() * 0.36);
    const color = colors[i % colors.length];
    const ex = cx + Math.cos(angle) * len;
    const ey = cy + Math.sin(angle) * len + 10;

    ctx.save();
    const trail = ctx.createLinearGradient(cx, cy, ex, ey);
    trail.addColorStop(0, 'rgba(255,255,255,0)');
    trail.addColorStop(0.45, `${color}99`);
    trail.addColorStop(1, color);
    ctx.strokeStyle = trail;
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * (radius * 0.14), cy + Math.sin(angle) * (radius * 0.14));
    ctx.quadraticCurveTo(
      cx + Math.cos(angle) * (len * 0.55),
      cy + Math.sin(angle) * (len * 0.55) - 6,
      ex,
      ey,
    );
    ctx.stroke();

    ctx.fillStyle = '#fffef0';
    ctx.beginPath();
    ctx.arc(ex, ey, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Inner ring
  const innerCount = Math.floor(rays * 0.55);
  for (let i = 0; i < innerCount; i++) {
    const angle = (Math.PI * 2 * i) / innerCount;
    const len = radius * 0.44;
    ctx.fillStyle = colors[(i + 1) % colors.length];
    ctx.beginPath();
    ctx.arc(cx + Math.cos(angle) * len, cy + Math.sin(angle) * len, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawFireworksBg(ctx: CanvasRenderingContext2D) {
  const sky = ctx.createLinearGradient(0, 0, 0, POSTCARD_HEIGHT);
  sky.addColorStop(0, '#0c1028');
  sky.addColorStop(0.45, '#191f4a');
  sky.addColorStop(0.8, '#2c2559');
  sky.addColorStop(1, '#3d2852');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, POSTCARD_WIDTH, POSTCARD_HEIGHT);

  drawStarField(ctx, 130, 101, 760);

  // Subtle crescent moon
  ctx.save();
  ctx.fillStyle = '#fff1b8';
  ctx.beginPath();
  ctx.arc(210, 165, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#111634';
  ctx.beginPath();
  ctx.arc(228, 154, 38, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Three rich firework bursts
  drawFireworkBurst(ctx, 430, 310, 190, ['#ffd666', '#ff8c66', '#fff5cc'], 28, 11);
  drawFireworkBurst(ctx, 1090, 270, 215, ['#ff7eb6', '#ffd166', '#8be9fd'], 32, 22);
  drawFireworkBurst(ctx, 790, 440, 145, ['#7ef0a2', '#ffe07d', '#c3a6ff'], 24, 33);
  drawFireworkBurst(ctx, 1280, 500, 105, ['#ffad66', '#fff3b0'], 18, 44);
  drawFireworkBurst(ctx, 190, 480, 95, ['#82d8ff', '#fff8dc'], 16, 55);

  // Distant hills silhouette
  ctx.fillStyle = '#121024';
  ctx.beginPath();
  ctx.moveTo(0, 860);
  ctx.quadraticCurveTo(280, 770, 560, 845);
  ctx.quadraticCurveTo(880, 750, 1180, 830);
  ctx.quadraticCurveTo(1360, 780, POSTCARD_WIDTH, 840);
  ctx.lineTo(POSTCARD_WIDTH, POSTCARD_HEIGHT);
  ctx.lineTo(0, POSTCARD_HEIGHT);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#090814';
  ctx.beginPath();
  ctx.moveTo(0, 915);
  ctx.quadraticCurveTo(420, 855, 820, 905);
  ctx.quadraticCurveTo(1200, 855, POSTCARD_WIDTH, 920);
  ctx.lineTo(POSTCARD_WIDTH, POSTCARD_HEIGHT);
  ctx.lineTo(0, POSTCARD_HEIGHT);
  ctx.closePath();
  ctx.fill();
}

function drawCityBg(ctx: CanvasRenderingContext2D) {
  const sky = ctx.createLinearGradient(0, 0, 0, POSTCARD_HEIGHT);
  sky.addColorStop(0, '#091429');
  sky.addColorStop(0.5, '#172b52');
  sky.addColorStop(0.76, '#394673');
  sky.addColorStop(1, '#121c33');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, POSTCARD_WIDTH, POSTCARD_HEIGHT);

  drawStarField(ctx, 90, 202, 560);

  // Soft horizon glow behind skyline
  const glow = ctx.createRadialGradient(760, 700, 60, 760, 700, 620);
  glow.addColorStop(0, 'rgba(255, 194, 112, 0.34)');
  glow.addColorStop(1, 'rgba(255, 194, 112, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 120, POSTCARD_WIDTH, 660);

  // Small distant fireworks
  drawFireworkBurst(ctx, 1080, 220, 115, ['#ffd97d', '#ff9b71'], 20, 211);
  drawFireworkBurst(ctx, 410, 250, 95, ['#8ce0ff', '#fff0b3'], 18, 222);

  // Iconic tiered tower (Taipei 101 inspired silhouette)
  const tx = 750;
  ctx.fillStyle = '#0f182e';
  ctx.fillRect(tx - 24, 330, 48, 390);
  for (let tier = 0; tier < 8; tier++) {
    const ty = 350 + tier * 42;
    ctx.beginPath();
    ctx.moveTo(tx - 24, ty + 42);
    ctx.lineTo(tx - 34, ty);
    ctx.lineTo(tx + 34, ty);
    ctx.lineTo(tx + 24, ty + 42);
    ctx.closePath();
    ctx.fill();
    // Lit band accent
    ctx.fillStyle = tier % 2 === 0 ? '#ffd770' : '#ffb84d';
    ctx.fillRect(tx - 28, ty + 6, 56, 3.5);
    ctx.fillStyle = '#0f182e';
  }
  // Spire
  ctx.fillStyle = '#0f182e';
  ctx.fillRect(tx - 16, 295, 32, 36);
  ctx.fillRect(tx - 3.5, 195, 7, 102);
  ctx.fillStyle = '#ffe58f';
  ctx.beginPath();
  ctx.arc(tx, 195, 6, 0, Math.PI * 2);
  ctx.fill();

  // Skyline buildings
  const rng = makeRng(2027);
  const backBuildings = [
    {x: 0, w: 120, h: 250},
    {x: 110, w: 110, h: 310},
    {x: 215, w: 130, h: 230},
    {x: 340, w: 105, h: 360},
    {x: 440, w: 115, h: 270},
    {x: 550, w: 110, h: 330},
    {x: 655, w: 80, h: 260},
    {x: 800, w: 95, h: 295},
    {x: 890, w: 125, h: 380},
    {x: 1010, w: 105, h: 265},
    {x: 1110, w: 140, h: 345},
    {x: 1245, w: 115, h: 290},
    {x: 1355, w: 145, h: 325},
  ];
  const horizonY = 720;

  for (const b of backBuildings) {
    ctx.fillStyle = '#141f3a';
    ctx.fillRect(b.x, horizonY - b.h, b.w, b.h);
    // Warm lit windows
    for (let wy = horizonY - b.h + 18; wy < horizonY - 18; wy += 24) {
      for (let wx = b.x + 14; wx < b.x + b.w - 16; wx += 20) {
        if (rng() > 0.36) {
          ctx.fillStyle = rng() > 0.25 ? '#ffd875' : '#9be7ff';
          ctx.globalAlpha = 0.45 + rng() * 0.5;
          ctx.fillRect(wx, wy, 9, 12);
        }
      }
    }
    ctx.globalAlpha = 1;
  }

  // Harbor water & shimmering city reflections
  const water = ctx.createLinearGradient(0, horizonY, 0, POSTCARD_HEIGHT);
  water.addColorStop(0, '#192a4f');
  water.addColorStop(1, '#091124');
  ctx.fillStyle = water;
  ctx.fillRect(0, horizonY, POSTCARD_WIDTH, POSTCARD_HEIGHT - horizonY);

  for (let i = 0; i < 160; i++) {
    const rx = rng() * POSTCARD_WIDTH;
    const ry = horizonY + 12 + rng() * (POSTCARD_HEIGHT - horizonY - 24);
    const rw = 16 + rng() * 68;
    ctx.fillStyle = i % 5 === 0 ? '#8ae0ff' : '#ffd573';
    ctx.globalAlpha = 0.1 + rng() * 0.28;
    ctx.fillRect(rx, ry, rw, 3);
  }
  ctx.globalAlpha = 1;

  // Golden tower reflection streak
  for (let ry = horizonY + 8; ry < POSTCARD_HEIGHT - 16; ry += 11) {
    const spread = (ry - horizonY) * 0.16;
    ctx.fillStyle = '#ffe082';
    ctx.globalAlpha = 0.34 - (ry - horizonY) / 900;
    ctx.fillRect(tx - 14 - spread + rng() * 14, ry, 28 + spread * 1.4, 4);
  }
  ctx.globalAlpha = 1;

  // Promenade wall
  ctx.fillStyle = '#090e1c';
  ctx.fillRect(0, horizonY - 6, POSTCARD_WIDTH, 10);
}

function drawFujiBg(ctx: CanvasRenderingContext2D) {
  const sky = ctx.createLinearGradient(0, 0, 0, 660);
  sky.addColorStop(0, '#364d80');
  sky.addColorStop(0.32, '#8b6a94');
  sky.addColorStop(0.66, '#ea907a');
  sky.addColorStop(1, '#ffd98e');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, POSTCARD_WIDTH, 680);

  // Glowing sunrise disc
  const sunX = 1040;
  const sunY = 475;
  const sunHalo = ctx.createRadialGradient(sunX, sunY, 35, sunX, sunY, 320);
  sunHalo.addColorStop(0, 'rgba(255, 250, 214, 0.95)');
  sunHalo.addColorStop(0.35, 'rgba(255, 211, 130, 0.55)');
  sunHalo.addColorStop(1, 'rgba(255, 162, 112, 0)');
  ctx.fillStyle = sunHalo;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 320, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fff5cf';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 74, 0, Math.PI * 2);
  ctx.fill();

  // Soft pastel cloud ribbons
  ctx.fillStyle = 'rgba(255, 232, 206, 0.52)';
  const drawCloud = (cx: number, cy: number, rx: number, ry: number) => {
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  };
  drawCloud(310, 240, 170, 24);
  drawCloud(380, 252, 120, 18);
  drawCloud(1230, 290, 180, 22);
  drawCloud(180, 560, 240, 26);
  drawCloud(1320, 575, 220, 24);

  // Mount Fuji body
  const baseLine = 680;
  const peakY = 235;
  const peakX = 720;
  const fujiGrad = ctx.createLinearGradient(peakX, peakY, peakX, baseLine);
  fujiGrad.addColorStop(0, '#5a6394');
  fujiGrad.addColorStop(0.65, '#3b4a7d');
  fujiGrad.addColorStop(1, '#26345e');
  ctx.fillStyle = fujiGrad;
  ctx.beginPath();
  ctx.moveTo(peakX - 58, peakY);
  ctx.quadraticCurveTo(peakX - 240, 520, peakX - 540, baseLine);
  ctx.lineTo(peakX + 560, baseLine);
  ctx.quadraticCurveTo(peakX + 250, 520, peakX + 58, peakY);
  ctx.closePath();
  ctx.fill();

  // Snow cap
  ctx.fillStyle = '#fff9f0';
  ctx.beginPath();
  ctx.moveTo(peakX - 58, peakY);
  ctx.quadraticCurveTo(peakX - 115, 315, peakX - 175, 385);
  ctx.lineTo(peakX - 118, 360);
  ctx.lineTo(peakX - 74, 412);
  ctx.lineTo(peakX - 24, 370);
  ctx.lineTo(peakX + 36, 415);
  ctx.lineTo(peakX + 92, 362);
  ctx.lineTo(peakX + 168, 386);
  ctx.quadraticCurveTo(peakX + 115, 310, peakX + 58, peakY);
  ctx.closePath();
  ctx.fill();

  // Lake reflection area
  const lake = ctx.createLinearGradient(0, baseLine, 0, POSTCARD_HEIGHT);
  lake.addColorStop(0, '#f2b891');
  lake.addColorStop(0.45, '#b88ca6');
  lake.addColorStop(1, '#4f5d8c');
  ctx.fillStyle = lake;
  ctx.fillRect(0, baseLine, POSTCARD_WIDTH, POSTCARD_HEIGHT - baseLine);

  // Inverted Fuji reflection
  ctx.save();
  ctx.globalAlpha = 0.28;
  ctx.fillStyle = '#3b4a7d';
  ctx.beginPath();
  ctx.moveTo(peakX - 520, baseLine);
  ctx.lineTo(peakX + 520, baseLine);
  ctx.lineTo(peakX + 58, 960);
  ctx.lineTo(peakX - 58, 960);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Sun shimmer on lake
  const rng = makeRng(303);
  for (let y = baseLine + 10; y < POSTCARD_HEIGHT - 12; y += 14) {
    const w = 130 + (y - baseLine) * 0.4;
    ctx.fillStyle = '#fff1c2';
    ctx.globalAlpha = 0.45 - (y - baseLine) / 900;
    ctx.fillRect(sunX - w / 2 + (rng() - 0.5) * 24, y, w, 4.5);
  }
  ctx.globalAlpha = 1;

  // Classic small red torii gate silhouette on left shore
  ctx.fillStyle = '#a8332a';
  ctx.fillRect(145, 760, 12, 110);
  ctx.fillRect(218, 760, 12, 110);
  ctx.fillRect(126, 756, 122, 14);
  ctx.fillRect(136, 782, 102, 10);
  ctx.fillStyle = '#2d1c1c';
  ctx.fillRect(120, 750, 134, 8);
}

function drawAuroraBg(ctx: CanvasRenderingContext2D) {
  const sky = ctx.createLinearGradient(0, 0, 0, POSTCARD_HEIGHT);
  sky.addColorStop(0, '#071124');
  sky.addColorStop(0.55, '#0f2744');
  sky.addColorStop(1, '#1a3859');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, POSTCARD_WIDTH, POSTCARD_HEIGHT);

  drawStarField(ctx, 160, 404, 650, '#e8f7ff');

  // Sweeping aurora ribbons
  const drawRibbon = (
    yBase: number,
    amp: number,
    height: number,
    c1: string,
    c2: string,
    phase: number,
  ) => {
    ctx.save();
    for (let x = -40; x <= POSTCARD_WIDTH + 40; x += 14) {
      const t = x / POSTCARD_WIDTH;
      const y = yBase + Math.sin(t * Math.PI * 2.2 + phase) * amp + Math.cos(t * Math.PI * 4) * (amp * 0.25);
      const grad = ctx.createLinearGradient(x, y - height, x, y + 36);
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(0.45, c1);
      grad.addColorStop(0.85, c2);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(x, y - height, 18, height + 36);
    }
    ctx.restore();
  };

  drawRibbon(430, 80, 260, 'rgba(130, 96, 255, 0.24)', 'rgba(66, 245, 179, 0.42)', 0.4);
  drawRibbon(370, 65, 220, 'rgba(84, 214, 255, 0.24)', 'rgba(116, 255, 178, 0.52)', 1.9);

  // Snow-capped mountain range
  ctx.fillStyle = '#182b47';
  ctx.beginPath();
  ctx.moveTo(0, 760);
  ctx.lineTo(220, 595);
  ctx.lineTo(420, 700);
  ctx.lineTo(680, 555);
  ctx.lineTo(940, 685);
  ctx.lineTo(1210, 575);
  ctx.lineTo(1430, 690);
  ctx.lineTo(POSTCARD_WIDTH, 660);
  ctx.lineTo(POSTCARD_WIDTH, POSTCARD_HEIGHT);
  ctx.lineTo(0, POSTCARD_HEIGHT);
  ctx.closePath();
  ctx.fill();

  // Snow slopes highlights
  ctx.fillStyle = '#d8eefc';
  const peakHighlight = (px: number, py: number, leftDx: number, rightDx: number) => {
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px + leftDx, py + 76);
    ctx.lineTo(px - 10, py + 58);
    ctx.lineTo(px + 22, py + 82);
    ctx.lineTo(px + rightDx, py + 62);
    ctx.closePath();
    ctx.fill();
  };
  peakHighlight(220, 595, -58, 52);
  peakHighlight(680, 555, -72, 66);
  peakHighlight(1210, 575, -62, 58);

  // Foreground snow hills
  const snowGrad = ctx.createLinearGradient(0, 760, 0, POSTCARD_HEIGHT);
  snowGrad.addColorStop(0, '#c2e1f5');
  snowGrad.addColorStop(1, '#78a5c9');
  ctx.fillStyle = snowGrad;
  ctx.beginPath();
  ctx.moveTo(0, 810);
  ctx.quadraticCurveTo(420, 730, 820, 810);
  ctx.quadraticCurveTo(1180, 745, POSTCARD_WIDTH, 820);
  ctx.lineTo(POSTCARD_WIDTH, POSTCARD_HEIGHT);
  ctx.lineTo(0, POSTCARD_HEIGHT);
  ctx.closePath();
  ctx.fill();

  // Pine silhouettes
  const pines = [90, 145, 195, 1290, 1345, 1405];
  for (const x of pines) {
    const h = 110 + (x % 35) * 1.4;
    const baseY = 860 + (x % 2) * 18;
    ctx.fillStyle = '#0e2238';
    for (let tier = 0; tier < 3; tier++) {
      const ty = baseY - h + tier * 28;
      const hw = 24 + tier * 12;
      ctx.beginPath();
      ctx.moveTo(x, ty);
      ctx.lineTo(x - hw, ty + 48);
      ctx.lineTo(x + hw, ty + 48);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Falling snowflakes
  const rng = makeRng(444);
  for (let i = 0; i < 90; i++) {
    ctx.fillStyle = '#ffffff';
    ctx.globalAlpha = 0.4 + rng() * 0.55;
    ctx.beginPath();
    ctx.arc(rng() * POSTCARD_WIDTH, rng() * POSTCARD_HEIGHT, 2 + rng() * 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawVoxelBlock(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
  highlight?: string,
) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, size, size);
  if (highlight) {
    ctx.fillStyle = highlight;
    ctx.fillRect(x, y, size, Math.max(4, size * 0.2));
  }
}

function drawMcCherryBg(ctx: CanvasRenderingContext2D) {
  // Bright Minecraft spring sky
  const sky = ctx.createLinearGradient(0, 0, 0, POSTCARD_HEIGHT);
  sky.addColorStop(0, '#78b9f5');
  sky.addColorStop(0.55, '#bde2ff');
  sky.addColorStop(1, '#ffe6f0');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, POSTCARD_WIDTH, POSTCARD_HEIGHT);

  // Classic square Minecraft sun
  drawVoxelBlock(ctx, 1140, 115, 110, '#fff7c2', '#ffffff');
  ctx.fillStyle = 'rgba(255, 245, 190, 0.28)';
  ctx.fillRect(1110, 85, 170, 170);

  // Blocky white clouds
  const clouds = [
    [180, 140, 220, 46],
    [240, 110, 120, 32],
    [640, 175, 260, 48],
    [710, 142, 130, 34],
    [1310, 260, 180, 42],
  ];
  for (const [cx, cy, cw, ch] of clouds) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.fillRect(cx, cy, cw, ch);
    ctx.fillStyle = 'rgba(220, 232, 248, 0.8)';
    ctx.fillRect(cx, cy + ch - 10, cw, 10);
  }

  // Distant blocky cherry hills
  const cell = 36;
  ctx.fillStyle = '#8ec29e';
  for (let gx = 0; gx < POSTCARD_WIDTH; gx += cell) {
    const h = 4 + Math.round(Math.sin(gx * 0.004) * 2 + Math.cos(gx * 0.009) * 1.5);
    const topY = 660 - h * cell;
    ctx.fillRect(gx, topY, cell, POSTCARD_HEIGHT - topY);
    ctx.fillStyle = '#f2b8cf';
    ctx.fillRect(gx, topY, cell, cell * 0.45);
    ctx.fillStyle = '#8ec29e';
  }

  // Waterfalls in distance
  ctx.fillStyle = '#5eb8ff';
  ctx.fillRect(960, 560, 72, 220);
  ctx.fillStyle = '#9cd8ff';
  ctx.fillRect(974, 560, 18, 220);

  // Ground stepped grass & cherry petal carpet
  for (let gx = 0; gx < POSTCARD_WIDTH; gx += 40) {
    const offset = Math.round(Math.sin(gx * 0.008) * 16);
    const groundY = 760 + offset;
    drawVoxelBlock(ctx, gx, groundY, 40, '#7a583f');
    drawVoxelBlock(ctx, gx, groundY, 40, '#62a84b', '#87d466');
    if ((gx / 40) % 2 === 0) {
      ctx.fillStyle = '#f7bdd7';
      ctx.fillRect(gx + 6, groundY - 8, 12, 8);
      ctx.fillRect(gx + 22, groundY - 4, 10, 6);
    }
    ctx.fillStyle = '#6f4e37';
    ctx.fillRect(gx, groundY + 40, 40, POSTCARD_HEIGHT - groundY);
  }

  // Cherry blossom voxel trees (left & right framing the blessing area)
  const drawCherryTree = (trunkX: number, baseY: number, scale: number) => {
    const b = 34 * scale;
    // Trunk
    ctx.fillStyle = '#472a28';
    ctx.fillRect(trunkX, baseY - b * 4.2, b, b * 4.4);
    ctx.fillStyle = '#5c3734';
    ctx.fillRect(trunkX + b * 0.2, baseY - b * 4.2, b * 0.3, b * 4.4);

    // Blocky blossom canopy
    const blocks = [
      [-2.5, -5.2, '#f49ec0'],
      [-1.5, -5.2, '#f9bdd5'],
      [-0.5, -5.2, '#f089b3'],
      [0.5, -5.2, '#f9bdd5'],
      [1.5, -5.2, '#f49ec0'],
      [2.5, -5.2, '#f7aecb'],
      [-2, -6.2, '#f9bdd5'],
      [-1, -6.2, '#ffcee2'],
      [0, -6.2, '#f49ec0'],
      [1, -6.2, '#ffcee2'],
      [2, -6.2, '#f49ec0'],
      [-1, -7.2, '#ffcee2'],
      [0, -7.2, '#ffd9e8'],
      [1, -7.2, '#f9bdd5'],
      [-2.2, -4.3, '#e67ea7'],
      [2.1, -4.3, '#f089b3'],
    ] as const;
    for (const [ox, oy, c] of blocks) {
      drawVoxelBlock(ctx, trunkX + ox * b, baseY + oy * b, b + 1, c, 'rgba(255,255,255,0.22)');
    }
  };

  drawCherryTree(210, 770, 1.35);
  drawCherryTree(1240, 775, 1.25);

  // Floating cherry petals (square voxel confetti)
  const rng = makeRng(505);
  for (let i = 0; i < 65; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#ffc4dc' : '#ff94c0';
    ctx.globalAlpha = 0.72 + rng() * 0.28;
    const s = 8 + Math.floor(rng() * 8);
    ctx.fillRect(rng() * POSTCARD_WIDTH, rng() * 780, s, s);
  }
  ctx.globalAlpha = 1;
}

function drawMcEndBg(ctx: CanvasRenderingContext2D) {
  // Deep void purple-black sky
  const sky = ctx.createLinearGradient(0, 0, 0, POSTCARD_HEIGHT);
  sky.addColorStop(0, '#090612');
  sky.addColorStop(0.55, '#190f2e');
  sky.addColorStop(1, '#261442');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, POSTCARD_WIDTH, POSTCARD_HEIGHT);

  // Pixelated End sky stars (square voxels!)
  const rng = makeRng(606);
  for (let i = 0; i < 160; i++) {
    const s = 3 + Math.floor(rng() * 5);
    ctx.fillStyle = i % 5 === 0 ? '#d89eff' : i % 7 === 0 ? '#7df0e6' : '#f5ecff';
    ctx.globalAlpha = 0.35 + rng() * 0.65;
    ctx.fillRect(rng() * POSTCARD_WIDTH, rng() * 860, s, s);
  }
  ctx.globalAlpha = 1;

  // Purple portal nebula glow
  const nebula = ctx.createRadialGradient(750, 420, 40, 750, 420, 520);
  nebula.addColorStop(0, 'rgba(186, 85, 255, 0.32)');
  nebula.addColorStop(0.5, 'rgba(110, 52, 180, 0.14)');
  nebula.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = nebula;
  ctx.fillRect(0, 0, POSTCARD_WIDTH, POSTCARD_HEIGHT);

  // Floating End stone islands
  const drawIsland = (cx: number, cy: number, w: number, h: number) => {
    const b = 28;
    for (let dx = -w; dx <= w; dx++) {
      const colH = Math.max(1, Math.round(h * (1 - Math.abs(dx) / (w + 1.2))));
      for (let dy = 0; dy < colH; dy++) {
        const color = dy === 0 ? '#e3df9e' : dy % 2 === 0 ? '#cfcb8c' : '#b8b377';
        drawVoxelBlock(ctx, cx + dx * b, cy + dy * b, b, color, dy === 0 ? '#f0edb3' : undefined);
      }
    }
  };
  drawIsland(270, 560, 4, 3);
  drawIsland(1210, 535, 5, 3);
  drawIsland(750, 770, 12, 4);

  // Obsidian pillars + glowing End Crystals
  const pillars = [
    {x: 205, y: 310, w: 68, h: 250},
    {x: 1175, y: 270, w: 72, h: 265},
    {x: 490, y: 515, w: 58, h: 260},
    {x: 965, y: 495, w: 62, h: 280},
  ];
  for (const p of pillars) {
    ctx.fillStyle = '#1c1229';
    ctx.fillRect(p.x, p.y, p.w, p.h);
    ctx.fillStyle = '#2d1c42';
    ctx.fillRect(p.x + 8, p.y + 8, 12, p.h - 16);
    ctx.fillStyle = '#3b2457';
    ctx.fillRect(p.x + p.w - 18, p.y + 24, 10, p.h - 36);

    // End crystal floating above pillar
    const cx = p.x + p.w / 2;
    const cy = p.y - 34;
    const cg = ctx.createRadialGradient(cx, cy, 4, cx, cy, 52);
    cg.addColorStop(0, 'rgba(255, 112, 236, 0.72)');
    cg.addColorStop(1, 'rgba(255, 112, 236, 0)');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(cx, cy, 52, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ff9ef5';
    ctx.fillRect(cx - 14, cy - 14, 28, 28);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cx - 8, cy - 8, 16, 16);
  }
}

function drawMcOceanBg(ctx: CanvasRenderingContext2D) {
  const sea = ctx.createLinearGradient(0, 0, 0, POSTCARD_HEIGHT);
  sea.addColorStop(0, '#2bb8d4');
  sea.addColorStop(0.35, '#1979a8');
  sea.addColorStop(0.75, '#0f4770');
  sea.addColorStop(1, '#082742');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 0, POSTCARD_WIDTH, POSTCARD_HEIGHT);

  // Diagonal sunlit god-rays from water surface
  ctx.save();
  for (let i = 0; i < 6; i++) {
    const sx = 120 + i * 245;
    const ray = ctx.createLinearGradient(sx, 0, sx - 120, 760);
    ray.addColorStop(0, 'rgba(186, 248, 255, 0.28)');
    ray.addColorStop(1, 'rgba(186, 248, 255, 0)');
    ctx.fillStyle = ray;
    ctx.beginPath();
    ctx.moveTo(sx, 0);
    ctx.lineTo(sx + 85, 0);
    ctx.lineTo(sx - 95, 820);
    ctx.lineTo(sx - 180, 820);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Ocean Monument (prismarine stepped pyramid)
  const mx = 750;
  const baseY = 820;
  for (let step = 0; step < 6; step++) {
    const w = 680 - step * 86;
    const h = 44;
    const y = baseY - (step + 1) * h;
    ctx.fillStyle = step % 2 === 0 ? '#4d998d' : '#5cb0a2';
    ctx.fillRect(mx - w / 2, y, w, h);
    ctx.fillStyle = '#36756b';
    ctx.fillRect(mx - w / 2, y + h - 8, w, 8);
  }
  // Monument doorway & glowing sea lanterns
  ctx.fillStyle = '#1b4744';
  ctx.fillRect(mx - 64, baseY - 120, 128, 120);
  const lanterns = [
    [mx - 120, baseY - 108],
    [mx + 88, baseY - 108],
    [mx - 16, baseY - 220],
  ];
  for (const [lx, ly] of lanterns) {
    const lg = ctx.createRadialGradient(lx + 16, ly + 16, 4, lx + 16, ly + 16, 56);
    lg.addColorStop(0, 'rgba(179, 255, 240, 0.7)');
    lg.addColorStop(1, 'rgba(179, 255, 240, 0)');
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.arc(lx + 16, ly + 16, 56, 0, Math.PI * 2);
    ctx.fill();
    drawVoxelBlock(ctx, lx, ly, 32, '#c8fff3', '#effffa');
  }

  // Sandy voxel seabed
  for (let gx = 0; gx < POSTCARD_WIDTH; gx += 44) {
    const topY = 820 + (Math.round(Math.sin(gx * 0.01)) * 18);
    drawVoxelBlock(ctx, gx, topY, 44, '#d9cb91', '#e8dcab');
    ctx.fillStyle = '#c4b47c';
    ctx.fillRect(gx, topY + 44, 44, POSTCARD_HEIGHT - topY);
  }

  // Blocky kelp swaying gently
  const kelps = [120, 180, 290, 1210, 1290, 1380];
  for (let k = 0; k < kelps.length; k++) {
    const kx = kelps[k];
    const segs = 5 + (k % 4);
    for (let s = 0; s < segs; s++) {
      const sway = Math.round(Math.sin(s * 0.9 + k) * 10);
      drawVoxelBlock(ctx, kx + sway, 810 - s * 40, 32, s % 2 === 0 ? '#2f8f47' : '#3ca857');
    }
  }

  // Rising square bubbles
  const rng = makeRng(707);
  for (let i = 0; i < 42; i++) {
    const s = 10 + Math.floor(rng() * 14);
    ctx.strokeStyle = 'rgba(220, 252, 255, 0.72)';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(rng() * POSTCARD_WIDTH, rng() * 820, s, s);
  }
}

function drawMcVillageBg(ctx: CanvasRenderingContext2D) {
  // Cozy twilight snowy sky
  const sky = ctx.createLinearGradient(0, 0, 0, POSTCARD_HEIGHT);
  sky.addColorStop(0, '#131d3d');
  sky.addColorStop(0.45, '#2b3161');
  sky.addColorStop(0.75, '#594270');
  sky.addColorStop(1, '#2d3757');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, POSTCARD_WIDTH, POSTCARD_HEIGHT);

  // Square pixel stars + moon
  const rng = makeRng(808);
  for (let i = 0; i < 95; i++) {
    const s = 3 + Math.floor(rng() * 4);
    ctx.fillStyle = '#fff6cc';
    ctx.globalAlpha = 0.4 + rng() * 0.6;
    ctx.fillRect(rng() * POSTCARD_WIDTH, rng() * 580, s, s);
  }
  ctx.globalAlpha = 1;
  drawVoxelBlock(ctx, 180, 110, 92, '#fff1b8', '#ffffff');

  // Snowy ground blocks
  for (let gx = 0; gx < POSTCARD_WIDTH; gx += 42) {
    const gY = 740 + Math.round(Math.sin(gx * 0.007) * 14);
    drawVoxelBlock(ctx, gx, gY, 42, '#694d38');
    drawVoxelBlock(ctx, gx, gY, 42, '#edf6ff', '#ffffff');
    ctx.fillStyle = '#5c4330';
    ctx.fillRect(gx, gY + 42, 42, POSTCARD_HEIGHT - gY);
  }

  // Cozy voxel wooden houses with warm glowing windows
  const drawHouse = (x: number, y: number, w: number, h: number) => {
    // Timber wall
    ctx.fillStyle = '#755138';
    ctx.fillRect(x, y, w, h);
    // Corner logs
    ctx.fillStyle = '#473020';
    ctx.fillRect(x, y, 22, h);
    ctx.fillRect(x + w - 22, y, 22, h);
    // Stepped snow-covered roof
    for (let step = 0; step < 3; step++) {
      const rx = x - 24 + step * 28;
      const rw = w + 48 - step * 56;
      const ry = y - 28 - step * 28;
      ctx.fillStyle = '#4f3524';
      ctx.fillRect(rx, ry, rw, 30);
      ctx.fillStyle = '#eef6ff';
      ctx.fillRect(rx, ry, rw, 12);
    }
    // Glowing yellow windows
    const winX = [x + 42, x + w - 82];
    for (const wx of winX) {
      const wg = ctx.createRadialGradient(wx + 20, y + 60, 6, wx + 20, y + 60, 74);
      wg.addColorStop(0, 'rgba(255, 206, 84, 0.55)');
      wg.addColorStop(1, 'rgba(255, 206, 84, 0)');
      ctx.fillStyle = wg;
      ctx.beginPath();
      ctx.arc(wx + 20, y + 60, 74, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffd666';
      ctx.fillRect(wx, y + 40, 40, 42);
      ctx.strokeStyle = '#3b2416';
      ctx.lineWidth = 4;
      ctx.strokeRect(wx, y + 40, 40, 42);
    }
    // Door
    ctx.fillStyle = '#4a311e';
    ctx.fillRect(x + w / 2 - 22, y + h - 78, 44, 78);
  };

  drawHouse(160, 580, 230, 168);
  drawHouse(1080, 565, 250, 182);

  // Glowing village lanterns on fence posts
  const lanternPosts = [470, 1005];
  for (const lx of lanternPosts) {
    ctx.fillStyle = '#4a311e';
    ctx.fillRect(lx, 620, 18, 125);
    ctx.fillRect(lx, 620, 46, 14);
    const lg = ctx.createRadialGradient(lx + 38, 656, 4, lx + 38, 656, 90);
    lg.addColorStop(0, 'rgba(255, 214, 92, 0.8)');
    lg.addColorStop(1, 'rgba(255, 214, 92, 0)');
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.arc(lx + 38, 656, 90, 0, Math.PI * 2);
    ctx.fill();
    drawVoxelBlock(ctx, lx + 26, 640, 24, '#ffd75e', '#fff5bf');
  }

  // Snowy spruce trees
  const drawSpruce = (cx: number, baseY: number) => {
    ctx.fillStyle = '#40291b';
    ctx.fillRect(cx - 14, baseY - 90, 28, 95);
    const tiers = [
      {w: 150, y: baseY - 90},
      {w: 118, y: baseY - 148},
      {w: 84, y: baseY - 202},
      {w: 44, y: baseY - 248},
    ];
    for (const t of tiers) {
      drawVoxelBlock(ctx, cx - t.w / 2, t.y - 34, t.w, '#2d5c3a', '#edf6ff');
    }
  };
  drawSpruce(62, 745);
  drawSpruce(1425, 745);

  // Soft square snowfall
  for (let i = 0; i < 80; i++) {
    const s = 6 + Math.floor(rng() * 6);
    ctx.fillStyle = '#f2f8ff';
    ctx.globalAlpha = 0.5 + rng() * 0.45;
    ctx.fillRect(rng() * POSTCARD_WIDTH, rng() * POSTCARD_HEIGHT, s, s);
  }
  ctx.globalAlpha = 1;
}

export function drawPostcardBackground(
  ctx: CanvasRenderingContext2D,
  backgroundId: BackgroundId,
) {
  ctx.save();
  switch (backgroundId) {
    case 'fireworks':
      drawFireworksBg(ctx);
      break;
    case 'city':
      drawCityBg(ctx);
      break;
    case 'fuji':
      drawFujiBg(ctx);
      break;
    case 'aurora':
      drawAuroraBg(ctx);
      break;
    case 'mc-cherry':
      drawMcCherryBg(ctx);
      break;
    case 'mc-end':
      drawMcEndBg(ctx);
      break;
    case 'mc-ocean':
      drawMcOceanBg(ctx);
      break;
    case 'mc-village':
      drawMcVillageBg(ctx);
      break;
  }
  ctx.restore();
}
