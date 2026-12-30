import {useCallback, useEffect, useState} from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {ArrowUp} from 'lucide-react';
import {Navbar, type ThemeMode} from './components/Navbar';
import {MinecraftBlockIcon} from './components/MinecraftBlockIcon';
import {MinecraftArcade} from './components/MinecraftArcade';
import {WorldCountdownMap} from './components/WorldCountdownMap';
import {NewYearFortune} from './components/NewYearFortune';
import {PostcardWorkshop} from './components/PostcardWorkshop';
import {AdventCalendar} from './components/AdventCalendar';
import {SnowfallOverlay} from './components/SnowfallOverlay';
import {PageSpawnerOverlay} from './components/PageSpawnerOverlay';
import {HeroWishSky, type WishSyncMode} from './components/HeroWishSky';
import {WishStarComposer} from './components/WishStarComposer';
import {WarmImage} from './components/WarmImage';
import {NAV_ITEMS, PROFILE, type SectionId} from './data/profile';
import {auth, googleProvider, testConnection} from './lib/firebase';
import {
  deleteCloudWish,
  fetchMyCloudWish,
  getFriendlyWishErrorMessage,
  submitCloudWish,
  subscribePublicWishes,
} from './data/wishService';
import {
  appendWishStar,
  createWishStar,
  loadWishStars,
  saveWishStars,
  type WishStar,
} from './data/wishStars';

export default function App() {
  const [activeSection, setActiveSection] = useState<SectionId>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [themeMode, setThemeMode] = useState<ThemeMode>('day');
  const [snowEnabled, setSnowEnabled] = useState(false);

  // Local wishes used ONLY when cloud is offline / unavailable
  const [localWishes, setLocalWishes] = useState<WishStar[]>(() => loadWishStars());
  const [cloudWishes, setCloudWishes] = useState<WishStar[]>([]);
  const [myCloudWish, setMyCloudWish] = useState<WishStar | null>(null);
  const [syncMode, setSyncMode] = useState<WishSyncMode>('connecting');
  const [cloudAttempt, setCloudAttempt] = useState(0);

  const [authReady, setAuthReady] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [isSubmittingWish, setIsSubmittingWish] = useState(false);
  const [isDeletingWish, setIsDeletingWish] = useState(false);
  const [wishError, setWishError] = useState<string | null>(null);

  const [launchingWishId, setLaunchingWishId] = useState<string | null>(null);
  const [focusedWishId, setFocusedWishId] = useState<string | null>(null);

  const isNight = themeMode === 'night';
  const wishes = syncMode === 'cloud' ? cloudWishes : localWishes;
  const userUid = currentUser?.uid ?? null;

  useEffect(() => {
    saveWishStars(localWishes);
  }, [localWishes]);

  // Auth readiness listener (Google Sign-In only)
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      (user) => {
        setCurrentUser(user);
        setAuthReady(true);
      },
      () => {
        setCurrentUser(null);
        setAuthReady(true);
      },
    );
    return unsubscribe;
  }, []);

  // Startup Firestore connectivity check + live bounded subscription (limit 20)
  useEffect(() => {
    let active = true;
    let unsubscribeWishes: (() => void) | null = null;

    setSyncMode('connecting');

    void (async () => {
      const status = await testConnection();
      if (!active) return;

      if (status === 'offline') {
        setSyncMode('local');
        return;
      }

      unsubscribeWishes = subscribePublicWishes(
        userUid,
        (items) => {
          if (!active) return;
          setCloudWishes(items);
          setSyncMode('cloud');
          const mine = items.find((w) => w.isMine);
          if (mine) {
            setMyCloudWish(mine);
          } else if (!userUid) {
            setMyCloudWish(null);
          }
        },
        () => {
          if (!active) return;
          setSyncMode('error');
        },
      );
    })();

    return () => {
      active = false;
      if (unsubscribeWishes) unsubscribeWishes();
    };
  }, [userUid, cloudAttempt]);

  // One-time read on sign-in to check if the user already has a wish (even past top 20)
  useEffect(() => {
    if (syncMode !== 'cloud' || !userUid) {
      if (!userUid) setMyCloudWish(null);
      return;
    }

    let active = true;
    void fetchMyCloudWish(userUid)
      .then((mine) => {
        if (!active) return;
        setMyCloudWish(mine);
      })
      .catch(() => {
        // Keep current visible state; errors surface when user attempts to write/delete
      });

    return () => {
      active = false;
    };
  }, [syncMode, userUid]);

  const handleSignIn = useCallback(async () => {
    setAuthBusy(true);
    setWishError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      setWishError(getFriendlyWishErrorMessage(error));
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const handleSignOut = useCallback(async () => {
    setAuthBusy(true);
    setWishError(null);
    try {
      await signOut(auth);
      setMyCloudWish(null);
    } catch (error) {
      setWishError(getFriendlyWishErrorMessage(error));
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const handleRetryCloud = useCallback(() => {
    setWishError(null);
    setCloudAttempt((n) => n + 1);
  }, []);

  const handleClearWishError = useCallback(() => {
    setWishError(null);
  }, []);

  const handleAddWish = useCallback(
    async (text: string): Promise<WishStar | null> => {
      setWishError(null);

      if (syncMode === 'cloud') {
        if (!userUid) {
          setWishError('請先使用 Google 登入後再送出願望。');
          return null;
        }
        setIsSubmittingWish(true);
        try {
          const created = await submitCloudWish(userUid, text);
          setMyCloudWish(created);
          setLaunchingWishId(created.id);
          window.setTimeout(() => {
            setLaunchingWishId((cur) => (cur === created.id ? null : cur));
          }, 1100);
          return created;
        } catch (error) {
          setWishError(getFriendlyWishErrorMessage(error));
          return null;
        } finally {
          setIsSubmittingWish(false);
        }
      }

      // Honest local fallback (only when cloud is offline or erroring)
      const created = createWishStar(text, localWishes);
      if (!created) return null;
      setLocalWishes((prev) => appendWishStar(prev, created));
      setLaunchingWishId(created.id);
      window.setTimeout(() => {
        setLaunchingWishId((cur) => (cur === created.id ? null : cur));
      }, 1100);
      return created;
    },
    [syncMode, userUid, localWishes],
  );

  const handleDeleteWish = useCallback(
    async (id: string) => {
      setWishError(null);

      if (syncMode === 'cloud') {
        if (!userUid) {
          setWishError('請先登入 Google 帳號才能刪除自己的願望。');
          return;
        }
        setIsDeletingWish(true);
        try {
          await deleteCloudWish(userUid);
          setMyCloudWish(null);
          setFocusedWishId((cur) => (cur === id ? null : cur));
        } catch (error) {
          setWishError(getFriendlyWishErrorMessage(error));
        } finally {
          setIsDeletingWish(false);
        }
        return;
      }

      setLocalWishes((prev) => prev.filter((item) => item.id !== id));
      setFocusedWishId((cur) => (cur === id ? null : cur));
    },
    [syncMode, userUid],
  );

  const handleClearFocusedWish = useCallback(() => {
    setFocusedWishId(null);
  }, []);

  const handleToggleTheme = useCallback(() => {
    setThemeMode((prev) => (prev === 'day' ? 'night' : 'day'));
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('theme-minecraft-light', 'dark');
    if (themeMode === 'night') {
      root.classList.add('dark');
    } else {
      root.classList.add('theme-minecraft-light');
    }
  }, [themeMode]);

  const handleCloseMenu = useCallback(() => {
    setMobileMenuOpen(false);
  }, []);

  const handleToggleMenu = useCallback(() => {
    setMobileMenuOpen((prev) => !prev);
  }, []);

  const handleNavigate = useCallback((sectionId: SectionId) => {
    setMobileMenuOpen(false);
    setActiveSection(sectionId);
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({behavior: 'smooth', block: 'start'});
      window.history.replaceState(null, '', `#${sectionId}`);
    }
  }, []);

  const handleViewWishInSky = useCallback(
    (wishId?: string) => {
      handleNavigate('home');
      if (wishId) {
        setLaunchingWishId(wishId);
        setFocusedWishId(wishId);
        window.setTimeout(() => {
          setLaunchingWishId((cur) => (cur === wishId ? null : cur));
        }, 1100);
      }
    },
    [handleNavigate],
  );

  useEffect(() => {
    const sectionIds = NAV_ITEMS.map((item) => item.id);
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible.length > 0) {
          const id = visible[0].target.id as SectionId;
          setActiveSection(id);
        }
      },
      {
        rootMargin: '-25% 0px -55% 0px',
        threshold: [0.1, 0.35, 0.6],
      },
    );

    elements.forEach((el) => observer.observe(el));

    const handleScrollBottom = () => {
      const nearBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 40;
      if (nearBottom) {
        setActiveSection('contact');
      } else if (window.scrollY < 48) {
        setActiveSection('home');
      }
    };

    window.addEventListener('scroll', handleScrollBottom, {passive: true});

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', handleScrollBottom);
    };
  }, []);

  return (
    <div className="mc-canvas min-h-screen text-cocoa">
      <SnowfallOverlay enabled={snowEnabled} />
      <PageSpawnerOverlay
        userUid={userUid}
        syncMode={syncMode}
        authReady={authReady}
        authBusy={authBusy}
        onSignIn={handleSignIn}
      />
      <Navbar
        brandName={PROFILE.name}
        activeSection={activeSection}
        mobileMenuOpen={mobileMenuOpen}
        themeMode={themeMode}
        onToggleTheme={handleToggleTheme}
        onToggleMenu={handleToggleMenu}
        onCloseMenu={handleCloseMenu}
        onNavigate={handleNavigate}
      />

      <main className="mx-auto max-w-[1120px] px-6 md:px-10">
        {/* 首頁 */}
        <section
          id="home"
          className="scroll-mt-20 py-10 md:py-16 lg:py-20"
        >
          <HeroWishSky
            wishes={wishes}
            syncMode={syncMode}
            launchingWishId={launchingWishId}
            focusedWishId={focusedWishId}
            onDeleteWish={(id) => {
              void handleDeleteWish(id);
            }}
            onClearFocusedWish={handleClearFocusedWish}
          />

          <div className="grid grid-cols-1 items-stretch gap-12 md:gap-14 lg:grid-cols-12">
            <div className="flex flex-col justify-center lg:col-span-6">
              <p className="mb-6 text-sm tracking-wide text-cocoa-muted">
                {PROFILE.kicker}
              </p>
              <h1 className="mc-title-shadow heading-balance font-serif text-4xl font-semibold leading-[1.25] tracking-tight text-cocoa sm:text-5xl lg:text-[3.5rem]">
                {PROFILE.heroHeadline}
              </h1>
              <p className="mt-8 max-w-[34ch] text-base leading-[1.9] text-cocoa-muted md:text-lg">
                {PROFILE.heroLead}
              </p>

              <div className="mt-11 flex flex-wrap items-center gap-4">
                <a
                  href="#new-year"
                  onClick={(event) => {
                    event.preventDefault();
                    handleNavigate('new-year');
                  }}
                  className="mc-btn inline-flex min-h-[44px] items-center justify-center whitespace-nowrap px-6 py-2.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-milk-accent"
                >
                  跨年活動
                </a>
                <a
                  href="#about"
                  onClick={(event) => {
                    event.preventDefault();
                    handleNavigate('about');
                  }}
                  className="mc-btn-secondary inline-flex min-h-[44px] items-center justify-center whitespace-nowrap px-6 py-2.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-milk-accent"
                >
                  認識 Rich Kuo
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <WarmImage
                src={isNight ? PROFILE.heroImage.nightSrc : PROFILE.heroImage.src}
                alt={isNight ? PROFILE.heroImage.nightAlt : PROFILE.heroImage.alt}
                fallbackTitle="Rich Kuo 的方塊書桌"
                aspectClassName="aspect-[4/3] lg:h-full lg:min-h-[380px]"
                priority
              />
            </div>
          </div>
        </section>

        {/* 跨年活動：全球時區倒數地圖 + 新年籤 */}
        <section
          id="new-year"
          className="mc-divider scroll-mt-20 border-t py-16 md:py-24"
        >
          <div className="mb-10 max-w-xl">
            <h2 className="inline-flex items-center gap-3 font-serif text-2xl font-semibold tracking-tight text-cocoa md:text-3xl">
              <MinecraftBlockIcon kind="lantern" className="h-6 w-6" />
              <span>跨年活動</span>
            </h2>
            <p className="mt-2 text-sm text-cocoa-muted">
              一起追全球 2027 跨年線、抽一支專屬新年籤，再做一張 2027 明信片帶走。
            </p>
          </div>

          <div className="flex flex-col gap-8">
            <WorldCountdownMap />
            <AdventCalendar
              snowEnabled={snowEnabled}
              onToggleSnow={() => setSnowEnabled((prev) => !prev)}
            />
            <NewYearFortune />
            <PostcardWorkshop />
          </div>
        </section>

        {/* 關於我 */}
        <section
          id="about"
          className="mc-divider scroll-mt-20 border-t py-16 md:py-24"
        >
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-4">
              <h2 className="inline-flex items-center gap-3 font-serif text-2xl font-semibold tracking-tight text-cocoa md:text-3xl">
                <MinecraftBlockIcon kind="book" className="h-6 w-6" />
                <span>關於我</span>
              </h2>
              <p className="mt-2 text-sm text-cocoa-muted">
                {PROFILE.aboutSubtitle}
              </p>
            </div>

            <div className="mc-panel p-6 sm:p-8 lg:col-span-8">
              <p className="heading-balance font-serif text-xl font-medium leading-[1.65] text-cocoa md:text-2xl">
                {PROFILE.aboutLead}
              </p>
              <p className="mt-5 max-w-[60ch] text-base leading-[1.85] text-cocoa-muted">
                {PROFILE.aboutBody}
              </p>

              <dl className="mc-divider mt-10 grid grid-cols-1 gap-4 border-t pt-8 sm:grid-cols-3 sm:gap-5">
                {PROFILE.aboutHighlights.map((item) => (
                  <div key={item.label} className="mc-slot p-3.5">
                    <dt className="text-xs text-cocoa-muted">{item.label}</dt>
                    <dd className="mt-1.5 text-sm font-medium text-cocoa">
                      {item.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          <WishStarComposer
            wishes={wishes}
            syncMode={syncMode}
            authReady={authReady}
            isSignedIn={Boolean(currentUser)}
            myCloudWish={myCloudWish}
            isSubmitting={isSubmittingWish}
            isDeleting={isDeletingWish}
            authBusy={authBusy}
            errorMessage={wishError}
            onSignIn={handleSignIn}
            onSignOut={handleSignOut}
            onRetryCloud={handleRetryCloud}
            onAddWish={handleAddWish}
            onDeleteWish={handleDeleteWish}
            onViewInSky={handleViewWishInSky}
            onClearError={handleClearWishError}
          />
        </section>

        {/* 技能與興趣 */}
        <section
          id="skills"
          className="mc-divider scroll-mt-20 border-t py-16 md:py-24"
        >
          <div className="mb-12 max-w-xl">
            <h2 className="inline-flex items-center gap-3 font-serif text-2xl font-semibold tracking-tight text-cocoa md:text-3xl">
              <MinecraftBlockIcon kind="chest" className="h-6 w-6" />
              <span>技能與興趣</span>
            </h2>
            <p className="mt-2 text-sm text-cocoa-muted">
              {PROFILE.skillsSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-12 md:grid-cols-2 md:gap-16">
            <div>
              <h3 className="mb-4 text-sm font-medium text-cocoa-muted">
                技能
              </h3>
              <ul className="flex flex-col gap-3">
                {PROFILE.skills.map((skill) => (
                  <li
                    key={skill.name}
                    className="mc-slot flex flex-col gap-1.5 px-5 py-4"
                  >
                    <span className="font-serif text-lg font-medium text-cocoa">
                      {skill.name}
                    </span>
                    <span className="text-sm leading-[1.75] text-cocoa-muted">
                      {skill.note}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="mb-4 text-sm font-medium text-cocoa-muted">
                興趣
              </h3>
              <ul className="flex flex-col gap-3">
                {PROFILE.interests.map((interest) => (
                  <li
                    key={interest.name}
                    className="mc-slot flex flex-col gap-1.5 px-5 py-4"
                  >
                    <span className="font-serif text-lg font-medium text-cocoa">
                      {interest.name}
                    </span>
                    <span className="text-sm leading-[1.75] text-cocoa-muted">
                      {interest.note}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* 作品 */}
        <section
          id="projects"
          className="mc-divider scroll-mt-20 border-t py-24 md:py-32 lg:py-36"
        >
          <div className="mb-16 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="inline-flex items-center gap-3 font-serif text-2xl font-semibold tracking-tight text-cocoa md:text-3xl">
                <MinecraftBlockIcon kind="crafting" className="h-6 w-6" />
                <span>作品</span>
              </h2>
              <p className="mt-3 text-sm leading-[1.7] text-cocoa-muted">
                {PROFILE.projectsSubtitle}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-10">
            {PROFILE.projects.map((project) => (
              <article
                key={project.id}
                className="mc-panel group flex flex-col p-6 sm:p-8"
              >
                <WarmImage
                  src={isNight ? project.nightImageSrc : project.imageSrc}
                  alt={isNight ? project.nightImageAlt : project.imageAlt}
                  fallbackTitle={project.title}
                  aspectClassName="aspect-[4/3]"
                />

                <div className="mt-7 flex flex-1 flex-col">
                  <p className="text-xs text-cocoa-muted">
                    <span className="tabular-nums">{project.index}</span>
                    <span className="mx-2" aria-hidden="true">
                      ·
                    </span>
                    <span>{project.focus}</span>
                  </p>
                  <h3 className="mt-3 font-serif text-xl font-semibold leading-[1.4] text-cocoa">
                    {project.title}
                  </h3>
                  <p className="mt-4 flex-1 text-sm leading-[1.85] text-cocoa-muted">
                    {project.summary}
                  </p>

                  <div className="mc-divider mt-8 flex items-center justify-between border-t pt-5 text-sm">
                    <span className="text-cocoa-muted">作品連結</span>
                    <span className="font-medium text-cocoa">
                      {project.linkStatus}
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* 小遊戲 */}
        <section
          id="games"
          className="mc-divider scroll-mt-20 border-t py-16 md:py-24"
        >
          <div className="mb-10 max-w-xl">
            <h2 className="inline-flex items-center gap-3 font-serif text-2xl font-semibold tracking-tight text-cocoa md:text-3xl">
              <MinecraftBlockIcon kind="pickaxe" className="h-6 w-6" />
              <span>小遊戲</span>
            </h2>
            <p className="mt-2 text-sm text-cocoa-muted">
              {PROFILE.gamesSubtitle}
            </p>
          </div>

          <MinecraftArcade
            themeMode={themeMode}
            userUid={userUid}
            syncMode={syncMode}
            authReady={authReady}
            authBusy={authBusy}
            onSignIn={handleSignIn}
          />
        </section>

        {/* 聯絡 */}
        <section
          id="contact"
          className="mc-divider scroll-mt-20 border-t py-16 md:py-24"
        >
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-5">
              <h2 className="inline-flex items-center gap-3 font-serif text-2xl font-semibold tracking-tight text-cocoa md:text-3xl">
                <MinecraftBlockIcon kind="lantern" className="h-6 w-6" />
                <span>聯絡</span>
              </h2>
              <p className="mt-4 max-w-[36ch] text-base leading-[1.8] text-cocoa-muted">
                {PROFILE.contactIntro}
              </p>
            </div>

            <div className="lg:col-span-7">
              <dl className="mc-panel divide-y divide-milk-border px-6">
                {PROFILE.contacts.map((contact) => (
                  <div
                    key={contact.id}
                    className="flex items-center justify-between gap-4 py-6"
                  >
                    <dt className="font-serif text-lg font-medium text-cocoa">
                      {contact.label}
                    </dt>
                    <dd className="text-sm text-cocoa-muted">
                      {contact.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>
      </main>

      <footer className="mc-dirt-top bg-apricot">
        <div className="mx-auto flex max-w-[1120px] flex-col items-start justify-between gap-4 px-6 py-8 text-sm text-cocoa-muted sm:flex-row sm:items-center md:px-10">
          <p>
            {PROFILE.name}
            <span className="mx-2" aria-hidden="true">
              ·
            </span>
            GDGoC 個人介紹
          </p>
          <button
            type="button"
            onClick={() => handleNavigate('home')}
            className="mc-btn-secondary inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap px-3 py-1.5 text-sm transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-milk-accent"
          >
            <span>回到頂端</span>
            <ArrowUp className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </footer>
    </div>
  );
}
