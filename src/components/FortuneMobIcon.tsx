export type MobId =
  | 'axolotl'
  | 'turtle'
  | 'panda'
  | 'wolf'
  | 'bee'
  | 'cat'
  | 'sniffer'
  | 'allay'
  | 'parrot'
  | 'fox'
  | 'villager'
  | 'llama';

interface FortuneMobIconProps {
  mobId: MobId;
  className?: string;
}

export function FortuneMobIcon({
  mobId,
  className = 'h-12 w-12',
}: FortuneMobIconProps) {
  switch (mobId) {
    case 'axolotl':
      return (
        <svg viewBox="0 0 16 16" aria-hidden="true" className={`shrink-0 ${className}`}>
          <rect x="0" y="3" width="3" height="2" fill="#E86FA2" />
          <rect x="0" y="6" width="3" height="2" fill="#E86FA2" />
          <rect x="13" y="3" width="3" height="2" fill="#E86FA2" />
          <rect x="13" y="6" width="3" height="2" fill="#E86FA2" />
          <rect x="5" y="1" width="6" height="2" fill="#E86FA2" />
          <rect x="3" y="3" width="10" height="10" fill="#F9B4CE" />
          <rect x="4" y="4" width="8" height="8" fill="#FBC6DB" />
          <rect x="5" y="7" width="2" height="2" fill="#2A1D2B" />
          <rect x="9" y="7" width="2" height="2" fill="#2A1D2B" />
          <rect x="6" y="10" width="4" height="1" fill="#D96B96" />
        </svg>
      );
    case 'turtle':
      return (
        <svg viewBox="0 0 16 16" aria-hidden="true" className={`shrink-0 ${className}`}>
          <rect x="2" y="3" width="12" height="10" fill="#3B873E" />
          <rect x="3" y="4" width="10" height="8" fill="#4DA34E" />
          <rect x="4" y="5" width="3" height="3" fill="#2E6B30" />
          <rect x="9" y="5" width="3" height="3" fill="#2E6B30" />
          <rect x="4" y="7" width="2" height="2" fill="#181F18" />
          <rect x="10" y="7" width="2" height="2" fill="#181F18" />
          <rect x="4" y="10" width="8" height="2" fill="#82C46C" />
        </svg>
      );
    case 'panda':
      return (
        <svg viewBox="0 0 16 16" aria-hidden="true" className={`shrink-0 ${className}`}>
          <rect x="1" y="1" width="4" height="4" fill="#242424" />
          <rect x="11" y="1" width="4" height="4" fill="#242424" />
          <rect x="2" y="3" width="12" height="11" fill="#F2F2ED" />
          <rect x="3" y="6" width="4" height="4" fill="#242424" />
          <rect x="9" y="6" width="4" height="4" fill="#242424" />
          <rect x="5" y="7" width="1" height="2" fill="#FFFFFF" />
          <rect x="10" y="7" width="1" height="2" fill="#FFFFFF" />
          <rect x="7" y="10" width="2" height="2" fill="#242424" />
          <rect x="6" y="12" width="4" height="1" fill="#3D3D3D" />
        </svg>
      );
    case 'wolf':
      return (
        <svg viewBox="0 0 16 16" aria-hidden="true" className={`shrink-0 ${className}`}>
          <rect x="2" y="1" width="3" height="3" fill="#CFCBC4" />
          <rect x="11" y="1" width="3" height="3" fill="#CFCBC4" />
          <rect x="2" y="4" width="12" height="10" fill="#DCD9D2" />
          <rect x="3" y="4" width="10" height="4" fill="#C4BFB6" />
          <rect x="4" y="7" width="2" height="2" fill="#1E1E1E" />
          <rect x="10" y="7" width="2" height="2" fill="#1E1E1E" />
          <rect x="5" y="9" width="6" height="5" fill="#F0EDE7" />
          <rect x="7" y="10" width="2" height="2" fill="#242424" />
          <rect x="4" y="13" width="8" height="2" fill="#C93B2E" />
        </svg>
      );
    case 'bee':
      return (
        <svg viewBox="0 0 16 16" aria-hidden="true" className={`shrink-0 ${className}`}>
          <rect x="2" y="3" width="12" height="10" fill="#F2C138" />
          <rect x="2" y="10" width="12" height="2" fill="#3D2B1F" />
          <rect x="2" y="5" width="3" height="3" fill="#292420" />
          <rect x="11" y="5" width="3" height="3" fill="#292420" />
          <rect x="3" y="5" width="2" height="2" fill="#46C1E3" />
          <rect x="11" y="5" width="2" height="2" fill="#46C1E3" />
          <rect x="4" y="1" width="2" height="2" fill="#3D2B1F" />
          <rect x="10" y="1" width="2" height="2" fill="#3D2B1F" />
          <rect x="6" y="11" width="4" height="2" fill="#F2C138" />
        </svg>
      );
    case 'cat':
      return (
        <svg viewBox="0 0 16 16" aria-hidden="true" className={`shrink-0 ${className}`}>
          <rect x="2" y="2" width="3" height="3" fill="#E39D46" />
          <rect x="11" y="2" width="3" height="3" fill="#E39D46" />
          <rect x="2" y="4" width="12" height="10" fill="#F0B15D" />
          <rect x="2" y="4" width="4" height="4" fill="#E39D46" />
          <rect x="4" y="8" width="2" height="2" fill="#2D8C4E" />
          <rect x="10" y="8" width="2" height="2" fill="#2D8C4E" />
          <rect x="6" y="10" width="4" height="3" fill="#FAF0DC" />
          <rect x="7" y="10" width="2" height="1" fill="#D97E82" />
        </svg>
      );
    case 'sniffer':
      return (
        <svg viewBox="0 0 16 16" aria-hidden="true" className={`shrink-0 ${className}`}>
          <rect x="2" y="2" width="12" height="4" fill="#4D9E52" />
          <rect x="2" y="5" width="12" height="9" fill="#9E3B33" />
          <rect x="1" y="6" width="2" height="5" fill="#7D2B24" />
          <rect x="13" y="6" width="2" height="5" fill="#7D2B24" />
          <rect x="4" y="7" width="2" height="2" fill="#1F1412" />
          <rect x="10" y="7" width="2" height="2" fill="#1F1412" />
          <rect x="5" y="9" width="6" height="4" fill="#D9B14C" />
          <rect x="6" y="10" width="1" height="2" fill="#8C671E" />
          <rect x="9" y="10" width="1" height="2" fill="#8C671E" />
        </svg>
      );
    case 'allay':
      return (
        <svg viewBox="0 0 16 16" aria-hidden="true" className={`shrink-0 ${className}`}>
          <rect x="1" y="5" width="2" height="4" fill="#A6F5FF" opacity="0.85" />
          <rect x="13" y="5" width="2" height="4" fill="#A6F5FF" opacity="0.85" />
          <rect x="3" y="2" width="10" height="11" fill="#4EC6ED" />
          <rect x="4" y="3" width="8" height="9" fill="#7CE0FC" />
          <rect x="5" y="6" width="2" height="4" fill="#E8FFFF" />
          <rect x="9" y="6" width="2" height="4" fill="#E8FFFF" />
          <rect x="5" y="1" width="6" height="2" fill="#2A9BC4" />
        </svg>
      );
    case 'parrot':
      return (
        <svg viewBox="0 0 16 16" aria-hidden="true" className={`shrink-0 ${className}`}>
          <rect x="6" y="1" width="4" height="2" fill="#D9362B" />
          <rect x="3" y="3" width="10" height="11" fill="#E03E32" />
          <rect x="4" y="5" width="4" height="4" fill="#F2F2ED" />
          <rect x="8" y="5" width="4" height="4" fill="#F2F2ED" />
          <rect x="5" y="6" width="2" height="2" fill="#1A1A1A" />
          <rect x="9" y="6" width="2" height="2" fill="#1A1A1A" />
          <rect x="6" y="9" width="4" height="3" fill="#F2C83B" />
          <rect x="7" y="11" width="2" height="2" fill="#3B3B3B" />
        </svg>
      );
    case 'fox':
      return (
        <svg viewBox="0 0 16 16" aria-hidden="true" className={`shrink-0 ${className}`}>
          <rect x="2" y="1" width="3" height="3" fill="#423127" />
          <rect x="11" y="1" width="3" height="3" fill="#423127" />
          <rect x="2" y="4" width="12" height="9" fill="#D96E2B" />
          <rect x="2" y="9" width="5" height="4" fill="#F5EFE6" />
          <rect x="9" y="9" width="5" height="4" fill="#F5EFE6" />
          <rect x="4" y="7" width="2" height="2" fill="#1F1916" />
          <rect x="10" y="7" width="2" height="2" fill="#1F1916" />
          <rect x="7" y="10" width="2" height="2" fill="#2B211C" />
        </svg>
      );
    case 'villager':
      return (
        <svg viewBox="0 0 16 16" aria-hidden="true" className={`shrink-0 ${className}`}>
          <rect x="2" y="1" width="12" height="14" fill="#B58262" />
          <rect x="2" y="5" width="12" height="2" fill="#4F3527" />
          <rect x="4" y="7" width="2" height="2" fill="#349E48" />
          <rect x="10" y="7" width="2" height="2" fill="#349E48" />
          <rect x="6" y="7" width="4" height="7" fill="#99684B" />
          <rect x="6" y="11" width="4" height="3" fill="#85583E" />
        </svg>
      );
    case 'llama':
      return (
        <svg viewBox="0 0 16 16" aria-hidden="true" className={`shrink-0 ${className}`}>
          <rect x="3" y="1" width="2" height="3" fill="#C4B69F" />
          <rect x="11" y="1" width="2" height="3" fill="#C4B69F" />
          <rect x="3" y="4" width="10" height="11" fill="#EDE3D1" />
          <rect x="4" y="6" width="2" height="2" fill="#29221B" />
          <rect x="10" y="6" width="2" height="2" fill="#29221B" />
          <rect x="5" y="9" width="6" height="5" fill="#C9B79C" />
          <rect x="6" y="10" width="1" height="2" fill="#4A3C31" />
          <rect x="9" y="10" width="1" height="2" fill="#4A3C31" />
          <rect x="7" y="12" width="2" height="1" fill="#4A3C31" />
        </svg>
      );
  }
}
