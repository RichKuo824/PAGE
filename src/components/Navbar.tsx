import {useEffect} from 'react';
import {Menu, Moon, Sun, X} from 'lucide-react';
import {NAV_ITEMS, type SectionId} from '../data/profile';
import {MinecraftBlockIcon} from './MinecraftBlockIcon';

export type ThemeMode = 'day' | 'night';

interface NavbarProps {
  brandName: string;
  activeSection: SectionId;
  mobileMenuOpen: boolean;
  themeMode: ThemeMode;
  onToggleTheme: () => void;
  onToggleMenu: () => void;
  onCloseMenu: () => void;
  onNavigate: (sectionId: SectionId) => void;
}

export function Navbar({
  brandName,
  activeSection,
  mobileMenuOpen,
  themeMode,
  onToggleTheme,
  onToggleMenu,
  onCloseMenu,
  onNavigate,
}: NavbarProps) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && mobileMenuOpen) {
        onCloseMenu();
      }
    };

    const handleResize = () => {
      if (window.innerWidth >= 1024 && mobileMenuOpen) {
        onCloseMenu();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
    };
  }, [mobileMenuOpen, onCloseMenu]);

  const handleLinkClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    id: SectionId,
  ) => {
    event.preventDefault();
    onNavigate(id);
  };

  const isNight = themeMode === 'night';
  const themeAriaLabel = isNight
    ? '切換主題，目前為麥塊夜間深色模式，點擊切換為麥塊日間模式'
    : '切換主題，目前為麥塊日間模式，點擊切換為麥塊夜間深色模式';

  return (
    <header className="mc-header sticky top-0 z-40">
      <div className="mx-auto flex h-16 max-w-[1120px] items-center justify-between gap-2 px-4 sm:px-6 lg:gap-8 lg:px-10">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="#home"
          onClick={(event) => handleLinkClick(event, 'home')}
          className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap font-serif text-lg font-semibold tracking-tight text-cocoa transition-colors duration-150 hover:text-cocoa-muted focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-milk-accent sm:text-xl"
        >
          <MinecraftBlockIcon
            kind={isNight ? 'lantern' : 'grass'}
            className="h-5 w-5"
          />
          <span>{brandName}</span>
        </a>

        {/* Zone 2: Desktop single-line navigation links */}
        <nav
          aria-label="主導覽"
          className="hidden items-center gap-5 lg:flex xl:gap-6"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(event) => handleLinkClick(event, item.id)}
                aria-current={isActive ? 'location' : undefined}
                className={`relative shrink-0 whitespace-nowrap py-1 text-sm transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-milk-accent ${
                  isActive
                    ? 'font-medium text-cocoa'
                    : 'text-cocoa-muted hover:text-cocoa'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 bottom-0 h-[3px] bg-milk-accent transition-opacity duration-150 ${
                    isActive ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Theme toggle (mobile + desktop), desktop primary action & mobile hamburger */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-pressed={isNight}
            aria-label={themeAriaLabel}
            className="mc-btn-secondary inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap px-2.5 py-2 text-xs font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-milk-accent sm:px-3 sm:text-sm"
          >
            {isNight ? (
              <Sun className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span>切換主題</span>
          </button>

          <a
            href="#contact"
            onClick={(event) => handleLinkClick(event, 'contact')}
            className="mc-btn hidden shrink-0 whitespace-nowrap px-4 py-2 text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-milk-accent lg:inline-flex"
          >
            聯絡我
          </a>

          <button
            type="button"
            onClick={onToggleMenu}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav"
            aria-label={mobileMenuOpen ? '關閉導覽選單' : '開啟導覽選單'}
            className="mc-btn-secondary inline-flex min-h-[40px] min-w-[40px] items-center justify-center text-cocoa transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-milk-accent lg:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Minecraft grass/obsidian pixel strip under header */}
      <div className="mc-grass-strip" aria-hidden="true" />

      {/* Mobile collapsible navigation menu */}
      {mobileMenuOpen && (
        <nav
          id="mobile-nav"
          aria-label="手機版導覽選單"
          className="mc-mobile-nav px-6 py-3 lg:hidden"
        >
          <ul className="flex flex-col divide-y divide-milk-border">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    onClick={(event) => handleLinkClick(event, item.id)}
                    aria-current={isActive ? 'location' : undefined}
                    className={`flex min-h-[44px] items-center justify-between py-2.5 text-base transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-milk-accent ${
                      isActive
                        ? 'font-medium text-cocoa underline decoration-milk-accent decoration-2 underline-offset-4'
                        : 'text-cocoa hover:text-cocoa-muted'
                    }`}
                  >
                    <span>{item.label}</span>
                    {isActive && (
                      <span className="text-xs text-cocoa-muted">目前所在</span>
                    )}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </header>
  );
}
