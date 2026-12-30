export type OreType =
  | 'coal'
  | 'iron'
  | 'gold'
  | 'redstone'
  | 'emerald'
  | 'diamond'
  | 'tnt';

export type CraftItemType =
  | 'plank'
  | 'stick'
  | 'cobble'
  | 'coal'
  | 'wool'
  | 'torch'
  | 'crafting_table'
  | 'chest'
  | 'furnace'
  | 'pickaxe'
  | 'sword'
  | 'bed';

export type BuilderBlockType =
  | 'air'
  | 'grass'
  | 'dirt'
  | 'stone'
  | 'plank'
  | 'log'
  | 'glass'
  | 'leaves'
  | 'brick'
  | 'lantern';

export function OreBlockSprite({
  type,
  className = 'h-full w-full',
}: {
  type: OreType | 'stone';
  className?: string;
}) {
  if (type === 'tnt') {
    return (
      <svg viewBox="0 0 16 16" aria-hidden="true" className={className}>
        <rect width="16" height="16" fill="#B83227" />
        <rect x="0" y="0" width="4" height="16" fill="#D43E32" />
        <rect x="8" y="0" width="4" height="16" fill="#D43E32" />
        <rect x="0" y="5" width="16" height="6" fill="#F2ECE1" />
        <rect x="0" y="4" width="16" height="1" fill="#8E221A" />
        <rect x="0" y="11" width="16" height="1" fill="#8E221A" />
        <rect x="1" y="6" width="3" height="1" fill="#1F1C17" />
        <rect x="2" y="7" width="1" height="3" fill="#1F1C17" />
        <rect x="6" y="6" width="1" height="4" fill="#1F1C17" />
        <rect x="7" y="7" width="1" height="1" fill="#1F1C17" />
        <rect x="8" y="8" width="1" height="1" fill="#1F1C17" />
        <rect x="9" y="6" width="1" height="4" fill="#1F1C17" />
        <rect x="12" y="6" width="3" height="1" fill="#1F1C17" />
        <rect x="13" y="7" width="1" height="3" fill="#1F1C17" />
      </svg>
    );
  }

  const speckColor: Record<Exclude<OreType, 'tnt'>, [string, string]> = {
    coal: ['#262626', '#404040'],
    iron: ['#C9A98E', '#E8CEB6'],
    gold: ['#E6AE2E', '#FFE16B'],
    redstone: ['#BD2626', '#FF4C4C'],
    emerald: ['#28A745', '#69F08A'],
    diamond: ['#29B6C4', '#85F2FA'],
  };

  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className={className}>
      <rect width="16" height="16" fill="#7D7D7D" />
      <rect x="0" y="0" width="6" height="4" fill="#8A8A8A" />
      <rect x="6" y="4" width="6" height="4" fill="#707070" />
      <rect x="2" y="10" width="6" height="4" fill="#8C8C8C" />
      <rect x="10" y="10" width="6" height="6" fill="#6E6E6E" />
      {type !== 'stone' && (
        <>
          <rect x="2" y="3" width="3" height="2" fill={speckColor[type][0]} />
          <rect x="3" y="3" width="1" height="1" fill={speckColor[type][1]} />
          <rect x="9" y="2" width="3" height="3" fill={speckColor[type][0]} />
          <rect x="10" y="3" width="1" height="1" fill={speckColor[type][1]} />
          <rect x="5" y="7" width="3" height="3" fill={speckColor[type][0]} />
          <rect x="6" y="8" width="1" height="1" fill={speckColor[type][1]} />
          <rect x="11" y="9" width="3" height="2" fill={speckColor[type][0]} />
          <rect x="2" y="11" width="3" height="3" fill={speckColor[type][0]} />
          <rect x="3" y="12" width="1" height="1" fill={speckColor[type][1]} />
        </>
      )}
    </svg>
  );
}

export function CraftSprite({
  type,
  className = 'h-full w-full',
}: {
  type: CraftItemType;
  className?: string;
}) {
  switch (type) {
    case 'plank':
      return (
        <svg viewBox="0 0 16 16" aria-hidden="true" className={className}>
          <rect width="16" height="16" fill="#B8874B" />
          <rect x="0" y="3" width="16" height="1" fill="#875D30" />
          <rect x="0" y="7" width="16" height="1" fill="#875D30" />
          <rect x="0" y="11" width="16" height="1" fill="#875D30" />
          <rect x="0" y="15" width="16" height="1" fill="#875D30" />
          <rect x="5" y="0" width="1" height="3" fill="#875D30" />
          <rect x="11" y="4" width="1" height="3" fill="#875D30" />
          <rect x="4" y="8" width="1" height="3" fill="#875D30" />
          <rect x="12" y="12" width="1" height="3" fill="#875D30" />
          <rect x="1" y="1" width="4" height="1" fill="#CFA163" />
          <rect x="2" y="5" width="6" height="1" fill="#CFA163" />
        </svg>
      );
    case 'stick':
      return (
        <svg viewBox="0 0 16 16" aria-hidden="true" className={className}>
          <rect x="11" y="2" width="2" height="2" fill="#9E6E3C" />
          <rect x="9" y="4" width="2" height="2" fill="#85582C" />
          <rect x="7" y="6" width="2" height="2" fill="#9E6E3C" />
          <rect x="5" y="8" width="2" height="2" fill="#85582C" />
          <rect x="3" y="10" width="2" height="2" fill="#704923" />
          <rect x="2" y="12" width="2" height="2" fill="#593A1B" />
        </svg>
      );
    case 'cobble':
      return (
        <svg viewBox="0 0 16 16" aria-hidden="true" className={className}>
          <rect width="16" height="16" fill="#5A5A5A" />
          <rect x="1" y="1" width="6" height="4" fill="#8C8C8C" />
          <rect x="8" y="1" width="7" height="5" fill="#7A7A7A" />
          <rect x="1" y="6" width="5" height="4" fill="#757575" />
          <rect x="7" y="7" width="8" height="4" fill="#949494" />
          <rect x="1" y="11" width="7" height="4" fill="#8F8F8F" />
          <rect x="9" y="12" width="6" height="3" fill="#737373" />
        </svg>
      );
    case 'coal':
      return (
        <svg viewBox="0 0 16 16" aria-hidden="true" className={className}>
          <rect x="5" y="3" width="6" height="10" fill="#1E1E1E" />
          <rect x="3" y="5" width="10" height="6" fill="#2A2A2A" />
          <rect x="4" y="4" width="8" height="8" fill="#333333" />
          <rect x="5" y="5" width="2" height="2" fill="#545454" />
          <rect x="8" y="9" width="2" height="2" fill="#1A1A1A" />
        </svg>
      );
    case 'wool':
      return (
        <svg viewBox="0 0 16 16" aria-hidden="true" className={className}>
          <rect width="16" height="16" fill="#EFECE4" />
          <rect x="2" y="2" width="4" height="3" fill="#FFFFFF" />
          <rect x="9" y="4" width="4" height="4" fill="#DDD8CE" />
          <rect x="3" y="9" width="5" height="4" fill="#E3DFD5" />
          <rect x="10" y="11" width="4" height="3" fill="#FFFFFF" />
        </svg>
      );
    case 'torch':
      return (
        <svg viewBox="0 0 16 16" aria-hidden="true" className={className}>
          <rect x="7" y="7" width="2" height="7" fill="#85582C" />
          <rect x="7" y="6" width="2" height="1" fill="#5C3C1D" />
          <rect x="6" y="3" width="4" height="3" fill="#F29E38" />
          <rect x="7" y="2" width="2" height="3" fill="#FFE066" />
          <rect x="7" y="3" width="2" height="1" fill="#FFF7CC" />
        </svg>
      );
    case 'crafting_table':
      return (
        <svg viewBox="0 0 16 16" aria-hidden="true" className={className}>
          <rect width="16" height="16" fill="#8C5F34" />
          <rect x="0" y="0" width="16" height="4" fill="#C89352" />
          <rect x="3" y="1" width="2" height="2" fill="#593B1F" />
          <rect x="7" y="1" width="2" height="2" fill="#593B1F" />
          <rect x="11" y="1" width="2" height="2" fill="#593B1F" />
          <rect x="3" y="6" width="4" height="6" fill="#A8B0B5" />
          <rect x="9" y="7" width="4" height="3" fill="#593B1F" />
        </svg>
      );
    case 'chest':
      return (
        <svg viewBox="0 0 16 16" aria-hidden="true" className={className}>
          <rect x="1" y="2" width="14" height="13" fill="#3C372E" />
          <rect x="2" y="3" width="12" height="11" fill="#B07D3F" />
          <rect x="2" y="7" width="12" height="1" fill="#3C372E" />
          <rect x="7" y="6" width="2" height="4" fill="#E5E1D8" />
        </svg>
      );
    case 'furnace':
      return (
        <svg viewBox="0 0 16 16" aria-hidden="true" className={className}>
          <rect width="16" height="16" fill="#7D7D7D" />
          <rect x="3" y="3" width="10" height="3" fill="#2A2A2A" />
          <rect x="4" y="9" width="8" height="5" fill="#262626" />
          <rect x="6" y="11" width="4" height="2" fill="#F2852C" />
        </svg>
      );
    case 'pickaxe':
      return (
        <svg viewBox="0 0 16 16" aria-hidden="true" className={className}>
          <rect x="5" y="2" width="6" height="2" fill="#B8874B" />
          <rect x="4" y="3" width="8" height="2" fill="#9E6E3C" />
          <rect x="11" y="5" width="2" height="4" fill="#85582C" />
          <rect x="9" y="5" width="2" height="2" fill="#7D5432" />
          <rect x="7" y="7" width="2" height="2" fill="#7D5432" />
          <rect x="5" y="9" width="2" height="2" fill="#6B4729" />
          <rect x="3" y="11" width="2" height="2" fill="#593B1F" />
        </svg>
      );
    case 'sword':
      return (
        <svg viewBox="0 0 16 16" aria-hidden="true" className={className}>
          <rect x="11" y="2" width="3" height="3" fill="#CFA163" />
          <rect x="9" y="4" width="3" height="3" fill="#B8874B" />
          <rect x="7" y="6" width="3" height="3" fill="#CFA163" />
          <rect x="5" y="8" width="3" height="3" fill="#B8874B" />
          <rect x="4" y="7" width="2" height="5" fill="#5C3C1D" />
          <rect x="4" y="9" width="5" height="2" fill="#5C3C1D" />
          <rect x="2" y="12" width="2" height="2" fill="#85582C" />
        </svg>
      );
    case 'bed':
      return (
        <svg viewBox="0 0 16 16" aria-hidden="true" className={className}>
          <rect x="1" y="6" width="14" height="5" fill="#C93A2E" />
          <rect x="1" y="6" width="4" height="3" fill="#F2EFE8" />
          <rect x="1" y="11" width="14" height="2" fill="#9E6E3C" />
          <rect x="1" y="13" width="2" height="2" fill="#6E4B27" />
          <rect x="13" y="13" width="2" height="2" fill="#6E4B27" />
        </svg>
      );
  }
}

export function BuilderBlockSprite({
  type,
  className = 'h-full w-full',
}: {
  type: Exclude<BuilderBlockType, 'air'>;
  className?: string;
}) {
  switch (type) {
    case 'grass':
      return (
        <svg viewBox="0 0 16 16" aria-hidden="true" className={className}>
          <rect width="16" height="16" fill="#866043" />
          <rect width="16" height="5" fill="#5EA836" />
          <rect width="16" height="2" fill="#77CC49" />
          <rect x="2" y="5" width="3" height="2" fill="#4E9A35" />
          <rect x="8" y="5" width="2" height="3" fill="#4E9A35" />
          <rect x="12" y="5" width="3" height="2" fill="#4E9A35" />
          <rect x="4" y="11" width="2" height="2" fill="#6E4C34" />
        </svg>
      );
    case 'dirt':
      return (
        <svg viewBox="0 0 16 16" aria-hidden="true" className={className}>
          <rect width="16" height="16" fill="#866043" />
          <rect x="2" y="3" width="3" height="2" fill="#6E4C34" />
          <rect x="9" y="5" width="3" height="2" fill="#9E7454" />
          <rect x="4" y="10" width="2" height="2" fill="#9E7454" />
          <rect x="11" y="12" width="3" height="2" fill="#6E4C34" />
        </svg>
      );
    case 'stone':
      return <OreBlockSprite type="stone" className={className} />;
    case 'plank':
      return <CraftSprite type="plank" className={className} />;
    case 'log':
      return (
        <svg viewBox="0 0 16 16" aria-hidden="true" className={className}>
          <rect width="16" height="16" fill="#664A2B" />
          <rect x="2" y="0" width="2" height="16" fill="#4F3820" />
          <rect x="7" y="0" width="2" height="16" fill="#7A5B37" />
          <rect x="12" y="0" width="2" height="16" fill="#4F3820" />
        </svg>
      );
    case 'glass':
      return (
        <svg viewBox="0 0 16 16" aria-hidden="true" className={className}>
          <rect width="16" height="16" fill="rgba(186, 232, 245, 0.55)" />
          <rect x="0" y="0" width="16" height="2" fill="#DDF5FC" />
          <rect x="0" y="14" width="16" height="2" fill="#88C8DC" />
          <rect x="0" y="0" width="2" height="16" fill="#DDF5FC" />
          <rect x="14" y="0" width="2" height="16" fill="#88C8DC" />
          <rect x="3" y="3" width="3" height="1" fill="#FFFFFF" />
          <rect x="3" y="4" width="1" height="2" fill="#FFFFFF" />
          <rect x="11" y="11" width="2" height="1" fill="#FFFFFF" />
        </svg>
      );
    case 'leaves':
      return (
        <svg viewBox="0 0 16 16" aria-hidden="true" className={className}>
          <rect width="16" height="16" fill="#3D7F28" />
          <rect x="1" y="1" width="4" height="3" fill="#59AB39" />
          <rect x="9" y="2" width="5" height="4" fill="#2E611E" />
          <rect x="3" y="8" width="4" height="4" fill="#2E611E" />
          <rect x="10" y="9" width="4" height="4" fill="#59AB39" />
        </svg>
      );
    case 'brick':
      return (
        <svg viewBox="0 0 16 16" aria-hidden="true" className={className}>
          <rect width="16" height="16" fill="#C9C3B8" />
          <rect x="0" y="0" width="7" height="3" fill="#A64B38" />
          <rect x="8" y="0" width="8" height="3" fill="#943E2C" />
          <rect x="0" y="4" width="3" height="3" fill="#943E2C" />
          <rect x="4" y="4" width="8" height="3" fill="#B55540" />
          <rect x="13" y="4" width="3" height="3" fill="#A64B38" />
          <rect x="0" y="8" width="7" height="3" fill="#B55540" />
          <rect x="8" y="8" width="8" height="3" fill="#A64B38" />
          <rect x="0" y="12" width="3" height="4" fill="#A64B38" />
          <rect x="4" y="12" width="8" height="4" fill="#943E2C" />
          <rect x="13" y="12" width="3" height="4" fill="#B55540" />
        </svg>
      );
    case 'lantern':
      return (
        <svg viewBox="0 0 16 16" aria-hidden="true" className={className}>
          <rect x="6" y="1" width="4" height="2" fill="#3C372E" />
          <rect x="4" y="3" width="8" height="2" fill="#4E5359" />
          <rect x="4" y="5" width="8" height="8" fill="#3C372E" />
          <rect x="5" y="6" width="6" height="6" fill="#F29E38" />
          <rect x="6" y="7" width="4" height="4" fill="#FFE07D" />
          <rect x="3" y="13" width="10" height="2" fill="#4E5359" />
        </svg>
      );
  }
}
