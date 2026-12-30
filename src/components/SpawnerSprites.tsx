export type SpawnMobKind = 'zombie' | 'creeper' | 'skeleton' | 'slime';
export type SpawnOreKind = 'coal' | 'iron' | 'gold' | 'diamond' | 'emerald';

export interface MobMeta {
  kind: SpawnMobKind;
  name: string;
  hp: number;
  xp: number;
  particleColors: string[];
}

export interface OreMeta {
  kind: SpawnOreKind;
  name: string;
  dropName: string;
  hp: number;
  xp: number;
  rare: boolean;
  dotColor: string;
  particleColors: string[];
}

export const MOB_LIST: MobMeta[] = [
  {kind: 'zombie', name: '殭屍', hp: 3, xp: 15, particleColors: ['#5b8c4a', '#3d6331', '#4768a8']},
  {kind: 'creeper', name: '苦力怕', hp: 3, xp: 25, particleColors: ['#5cb852', '#3d8736', '#e6ffe0']},
  {kind: 'skeleton', name: '骷髏', hp: 2, xp: 18, particleColors: ['#dcd9cf', '#b5b1a5', '#525252']},
  {kind: 'slime', name: '史萊姆', hp: 2, xp: 12, particleColors: ['#74d96a', '#4fa847', '#b5ffb0']},
];

export const ORE_LIST: OreMeta[] = [
  {kind: 'coal', name: '煤炭礦', dropName: '煤炭', hp: 2, xp: 8, rare: false, dotColor: '#2c2c2c', particleColors: ['#787878', '#262626', '#4d4d4d']},
  {kind: 'iron', name: '鐵礦', dropName: '粗鐵', hp: 2, xp: 12, rare: false, dotColor: '#d4b499', particleColors: ['#828282', '#d4b499', '#a6886f']},
  {kind: 'gold', name: '金礦', dropName: '粗金', hp: 3, xp: 18, rare: false, dotColor: '#f5c242', particleColors: ['#828282', '#f5c242', '#ffe68a']},
  {kind: 'diamond', name: '鑽石礦', dropName: '鑽石', hp: 3, xp: 35, rare: true, dotColor: '#45e6f0', particleColors: ['#828282', '#45e6f0', '#b8fcff']},
  {kind: 'emerald', name: '綠寶石礦', dropName: '綠寶石', hp: 3, xp: 30, rare: true, dotColor: '#3fd963', particleColors: ['#828282', '#3fd963', '#a6ffba']},
];

export function SpawnerMobSprite({kind, className = 'h-11 w-11'}: {kind: SpawnMobKind; className?: string}) {
  switch (kind) {
    case 'zombie':
      return (
        <svg viewBox="0 0 16 16" aria-hidden="true" className={className}>
          <rect x="2" y="2" width="12" height="12" fill="#5b8c4a" stroke="#1e2e18" strokeWidth="1" />
          <rect x="2" y="2" width="12" height="3" fill="#466e38" />
          <rect x="4" y="7" width="3" height="2" fill="#1b2617" />
          <rect x="9" y="7" width="3" height="2" fill="#1b2617" />
          <rect x="6" y="10" width="4" height="2" fill="#3a5e2f" />
        </svg>
      );
    case 'creeper':
      return (
        <svg viewBox="0 0 16 16" aria-hidden="true" className={className}>
          <rect x="2" y="2" width="12" height="12" fill="#5cb852" stroke="#1f3d1c" strokeWidth="1" />
          <rect x="4" y="5" width="3" height="3" fill="#141f13" />
          <rect x="9" y="5" width="3" height="3" fill="#141f13" />
          <rect x="7" y="8" width="2" height="3" fill="#141f13" />
          <rect x="5" y="9" width="2" height="4" fill="#141f13" />
          <rect x="9" y="9" width="2" height="4" fill="#141f13" />
        </svg>
      );
    case 'skeleton':
      return (
        <svg viewBox="0 0 16 16" aria-hidden="true" className={className}>
          <rect x="2" y="2" width="12" height="12" fill="#dcd9cf" stroke="#3d3b36" strokeWidth="1" />
          <rect x="4" y="6" width="3" height="2" fill="#2e2d2a" />
          <rect x="9" y="6" width="3" height="2" fill="#2e2d2a" />
          <rect x="7" y="8" width="2" height="2" fill="#595750" />
          <rect x="4" y="11" width="8" height="1.5" fill="#2e2d2a" />
        </svg>
      );
    case 'slime':
      return (
        <svg viewBox="0 0 16 16" aria-hidden="true" className={className}>
          <rect x="2" y="2" width="12" height="12" fill="#74d96a" stroke="#285923" strokeWidth="1" />
          <rect x="4" y="4" width="8" height="8" fill="#54b34b" />
          <rect x="4" y="6" width="2" height="2" fill="#1c3618" />
          <rect x="10" y="6" width="2" height="2" fill="#1c3618" />
          <rect x="7" y="10" width="2" height="2" fill="#1c3618" />
        </svg>
      );
  }
}

export function SpawnerOreSprite({kind, className = 'h-11 w-11'}: {kind: SpawnOreKind; className?: string}) {
  const meta = ORE_LIST.find((o) => o.kind === kind) ?? ORE_LIST[0];
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className={className}>
      {/* Stone block base */}
      <rect x="1.5" y="1.5" width="13" height="13" fill="#7e7e7e" stroke="#2c2c2c" strokeWidth="1" />
      <rect x="2" y="2" width="12" height="2" fill="#999999" />
      <rect x="2" y="12" width="12" height="2" fill="#5e5e5e" />
      {/* Ore flecks */}
      <rect x="3.5" y="4" width="2.5" height="2" fill={meta.dotColor} />
      <rect x="9" y="3.5" width="3" height="2.5" fill={meta.dotColor} />
      <rect x="5" y="8" width="3" height="2.5" fill={meta.dotColor} />
      <rect x="10.5" y="9" width="2.2" height="2.5" fill={meta.dotColor} />
      <rect x="3.5" y="11" width="2" height="1.5" fill={meta.dotColor} />
    </svg>
  );
}
