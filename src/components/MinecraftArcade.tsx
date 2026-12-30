import {useState} from 'react';
import {Volume2, VolumeX} from 'lucide-react';
import {MiningGame} from './games/MiningGame';
import {CraftingGame} from './games/CraftingGame';
import {BuilderGame} from './games/BuilderGame';
import type {ThemeMode} from './Navbar';
import type {WishSyncMode} from './HeroWishSky';

type GameTab = 'mining' | 'crafting' | 'builder';

const GAME_TABS: {id: GameTab; label: string}[] = [
  {id: 'mining', label: '挖礦挑戰'},
  {id: 'crafting', label: '合成台試煉'},
  {id: 'builder', label: '方塊蓋屋'},
];

interface MinecraftArcadeProps {
  themeMode: ThemeMode;
  userUid: string | null;
  syncMode: WishSyncMode;
  authReady: boolean;
  authBusy: boolean;
  onSignIn: () => Promise<void>;
}

export function MinecraftArcade({
  themeMode,
  userUid,
  syncMode,
  authReady,
  authBusy,
  onSignIn,
}: MinecraftArcadeProps) {
  const [activeTab, setActiveTab] = useState<GameTab>('mining');
  const [soundEnabled, setSoundEnabled] = useState(true);

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="選擇麥塊小遊戲"
          className="flex flex-wrap items-center gap-2"
        >
          {GAME_TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[42px] whitespace-nowrap px-4 py-2 text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-milk-accent ${
                  active ? 'mc-btn' : 'mc-btn-secondary'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setSoundEnabled((prev) => !prev)}
          aria-pressed={soundEnabled}
          className="mc-btn-secondary inline-flex min-h-[42px] items-center gap-1.5 whitespace-nowrap px-3.5 py-2 text-xs font-medium sm:text-sm"
        >
          {soundEnabled ? (
            <Volume2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <VolumeX className="h-4 w-4 shrink-0" aria-hidden="true" />
          )}
          <span>{soundEnabled ? '音效：開' : '音效：關'}</span>
        </button>
      </div>

      {activeTab === 'mining' && <MiningGame soundEnabled={soundEnabled} />}
      {activeTab === 'crafting' && (
        <CraftingGame
          soundEnabled={soundEnabled}
          userUid={userUid}
          syncMode={syncMode}
          authReady={authReady}
          authBusy={authBusy}
          onSignIn={onSignIn}
        />
      )}
      {activeTab === 'builder' && (
        <BuilderGame soundEnabled={soundEnabled} themeMode={themeMode} />
      )}
    </div>
  );
}
