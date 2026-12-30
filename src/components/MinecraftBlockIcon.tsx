export type BlockIconKind =
  | 'grass'
  | 'book'
  | 'chest'
  | 'crafting'
  | 'lantern'
  | 'pickaxe';

interface MinecraftBlockIconProps {
  kind: BlockIconKind;
  className?: string;
}

export function MinecraftBlockIcon({
  kind,
  className = 'h-5 w-5',
}: MinecraftBlockIconProps) {
  switch (kind) {
    case 'grass':
      return (
        <svg
          viewBox="0 0 16 16"
          aria-hidden="true"
          className={`shrink-0 ${className}`}
        >
          <rect x="0" y="0" width="16" height="16" fill="#3C372E" />
          <rect x="1" y="1" width="14" height="14" fill="#866043" />
          <rect x="1" y="1" width="14" height="4" fill="#5EA836" />
          <rect x="1" y="1" width="14" height="2" fill="#77CC49" />
          <rect x="2" y="5" width="3" height="2" fill="#4E9A35" />
          <rect x="7" y="5" width="2" height="3" fill="#4E9A35" />
          <rect x="11" y="5" width="3" height="2" fill="#4E9A35" />
          <rect x="3" y="10" width="2" height="2" fill="#6E4C34" />
          <rect x="10" y="9" width="2" height="2" fill="#9E7454" />
          <rect x="6" y="12" width="3" height="2" fill="#6E4C34" />
        </svg>
      );
    case 'book':
      return (
        <svg
          viewBox="0 0 16 16"
          aria-hidden="true"
          className={`shrink-0 ${className}`}
        >
          <rect x="2" y="1" width="12" height="14" fill="#3C372E" />
          <rect x="3" y="2" width="10" height="12" fill="#9C4A33" />
          <rect x="3" y="2" width="2" height="12" fill="#733322" />
          <rect x="5" y="11" width="8" height="3" fill="#E8E0CB" />
          <rect x="6" y="4" width="6" height="2" fill="#E5B95C" />
          <rect x="6" y="7" width="4" height="1" fill="#C9765B" />
        </svg>
      );
    case 'chest':
      return (
        <svg
          viewBox="0 0 16 16"
          aria-hidden="true"
          className={`shrink-0 ${className}`}
        >
          <rect x="1" y="2" width="14" height="13" fill="#3C372E" />
          <rect x="2" y="3" width="12" height="11" fill="#B07D3F" />
          <rect x="2" y="3" width="12" height="2" fill="#CFA05A" />
          <rect x="2" y="7" width="12" height="1" fill="#3C372E" />
          <rect x="7" y="6" width="2" height="4" fill="#E5E1D8" />
          <rect x="7" y="8" width="2" height="2" fill="#A6A197" />
        </svg>
      );
    case 'crafting':
      return (
        <svg
          viewBox="0 0 16 16"
          aria-hidden="true"
          className={`shrink-0 ${className}`}
        >
          <rect x="1" y="1" width="14" height="14" fill="#3C372E" />
          <rect x="2" y="2" width="12" height="4" fill="#C89352" />
          <rect x="2" y="6" width="12" height="8" fill="#8C5F34" />
          <rect x="4" y="3" width="2" height="2" fill="#593B1F" />
          <rect x="7" y="3" width="2" height="2" fill="#593B1F" />
          <rect x="10" y="3" width="2" height="2" fill="#593B1F" />
          <rect x="4" y="8" width="3" height="4" fill="#A8B0B5" />
          <rect x="9" y="8" width="3" height="2" fill="#593B1F" />
        </svg>
      );
    case 'lantern':
      return (
        <svg
          viewBox="0 0 16 16"
          aria-hidden="true"
          className={`shrink-0 ${className}`}
        >
          <rect x="6" y="1" width="4" height="2" fill="#3C372E" />
          <rect x="4" y="3" width="8" height="2" fill="#4E5359" />
          <rect x="4" y="5" width="8" height="8" fill="#3C372E" />
          <rect x="5" y="6" width="6" height="6" fill="#F29E38" />
          <rect x="6" y="7" width="4" height="4" fill="#FFE07D" />
          <rect x="3" y="13" width="10" height="2" fill="#4E5359" />
        </svg>
      );
    case 'pickaxe':
      return (
        <svg
          viewBox="0 0 16 16"
          aria-hidden="true"
          className={`shrink-0 ${className}`}
        >
          <rect x="5" y="2" width="6" height="2" fill="#3ECAD1" />
          <rect x="4" y="3" width="8" height="2" fill="#2AA5AE" />
          <rect x="10" y="4" width="3" height="2" fill="#2AA5AE" />
          <rect x="11" y="5" width="2" height="4" fill="#21868F" />
          <rect x="9" y="5" width="2" height="2" fill="#7D5432" />
          <rect x="7" y="7" width="2" height="2" fill="#7D5432" />
          <rect x="5" y="9" width="2" height="2" fill="#6B4729" />
          <rect x="3" y="11" width="2" height="2" fill="#593B1F" />
          <rect x="2" y="12" width="2" height="2" fill="#4A3019" />
        </svg>
      );
  }
}
