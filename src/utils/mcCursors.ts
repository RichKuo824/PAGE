// Exact 16x16 vanilla Minecraft pixel-art grids matching the attached reference images:
// D = dark teal outline (#09201c)
// T = dark teal shade (#145c4f)
// M = mid diamond turquoise (#25b8a0)
// L = bright diamond cyan (#43ebd0)
// K = dark wood handle (#382611)
// W = mid wood handle (#664821)
// B = light wood handle (#8c642e)

const PALETTE: Record<string, string> = {
  D: '#09201c',
  T: '#145c4f',
  M: '#25b8a0',
  L: '#43ebd0',
  K: '#382611',
  W: '#664821',
  B: '#8c642e',
};

const DIAMOND_SWORD_GRID = [
  '.............DDD',
  '............DMLD',
  '...........DMLMD',
  '..........DMLMD.',
  '.........DMLMD..',
  '..DD....DMLMD...',
  '..DTD..DMLMD....',
  '..DTTDDMLMD.....',
  '...DTMLMMD......',
  '....DTTMD.......',
  '...DKDTMMD......',
  '..DKB.DTTD......',
  '.DKW...DTTD.....',
  'DDD.....DD......',
  'DMD.............',
  'DDD.............',
];

const DIAMOND_PICKAXE_GRID = [
  '................',
  '....DDDDDD......',
  '...DMLMMMDDKK...',
  '..DMMMMMMDWBBK..',
  '...DDDDDMDWKK...',
  '........DBTD....',
  '.......DWDMDMD..',
  '......DWD.DMMD..',
  '.....DWD..DMTD..',
  '....DWD...DMMD..',
  '...DWD....DMMD..',
  '..DWD.....DTTD..',
  '.DWD......DDDD..',
  '.DWK.......DD...',
  '.KK.............',
  '................',
];

function buildPixelCursorPngDataUri(grid: string[]): string {
  if (typeof document === 'undefined') return '';
  const scale = 2; // 16x16 -> crisp 32x32 cursor
  const canvas = document.createElement('canvas');
  canvas.width = 16 * scale;
  canvas.height = 16 * scale;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  ctx.imageSmoothingEnabled = false;
  for (let y = 0; y < grid.length; y++) {
    const row = grid[y];
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      const color = PALETTE[ch];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(x * scale, y * scale, scale, scale);
    }
  }
  return canvas.toDataURL('image/png');
}

export function applyMinecraftCursorVars(): void {
  if (typeof document === 'undefined') return;
  const swordUri = buildPixelCursorPngDataUri(DIAMOND_SWORD_GRID);
  const pickaxeUri = buildPixelCursorPngDataUri(DIAMOND_PICKAXE_GRID);
  const root = document.documentElement;
  if (swordUri) {
    root.style.setProperty('--mc-sword-cursor', `url("${swordUri}") 28 3, auto`);
  }
  if (pickaxeUri) {
    root.style.setProperty('--mc-pickaxe-cursor', `url("${pickaxeUri}") 24 6, pointer`);
  }
}
