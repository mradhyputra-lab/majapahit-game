import { useCallback, useEffect, useRef, useState, type CSSProperties, type Dispatch, type SetStateAction, type ReactNode } from 'react';
import { content as c } from './content';
import { initial, MenuScreen, PrologScreen, CharacterScreen, MapScreen, SettingsScreen, PlaceholderScreen, type Game, type Screen } from './App';
import World from './World';
import Trowulan from './Trowulan';
import MinigameMap from './MinigameMap';
import MinigameTimeline from './MinigameTimeline';
import BossMission from './BossMission';
import { useBossMission } from './use-boss-mission';
import Archive from './Archive';
import Pause from './Pause';
import ExtraMission from './ExtraMission';
import type { MissionId } from './mission-data';
import { SuspendedContext, ToastViewport, useClearNotifications, useNotifications } from './game-systems';
import { clearProgress, loadProgress, saveProgress } from './progress';
import { withScores } from './score';
import { LoadingScreen, PortraitNotice, ScreenDissolve, useBootSequence, usePresentationAudio, usePresentationPreferences } from './PolishEffects';
import { MotionContext } from './presentation';
import Challenge from './Challenge';

export default function GameApplication() {
  const [screen, setScreen] = useState<Screen>('menu');
  const [game, setRawGame] = useState<Game>(() => {
    const loaded = loadProgress(initial);
    return loaded
      ? withScores({
          ...initial,
          ...loaded,
          unlockedLocations: loaded.unlockedLocations?.length ? loaded.unlockedLocations : initial.unlockedLocations,
        })
      : withScores({ ...initial, perfectBonus: 0, mapHintCost: 0 });
  });
  const setGame = useCallback<Dispatch<SetStateAction<Game>>>(
    (action) => setRawGame((old) => withScores(typeof action === 'function' ? action(old) : action)),
    []
  );
  const [scale, setScale] = useState(1);
  const [heldScreen, setHeldScreen] = useState<Screen | null>(null);
  const { loading, progress, tip } = useBootSequence();
  const { reduced, portrait } = usePresentationPreferences(game.settings.reduceMotion);
  usePresentationAudio(game);
  const returns = useRef<Partial<Record<Screen, Screen>>>({});
  const baseline = useRef<Game | null>(null);
  const committed = useRef(false);
  const persistReady = useRef(false);
  const skipSave = useRef(false);
  const notify = useNotifications();
  const clearNotifications = useClearNotifications();
  const boss = useBossMission(game, setGame, setScreen);
  const seenBadges = useRef(new Set(game.badges));

  useEffect(() => {
    if (!persistReady.current) {
      persistReady.current = true;
      return;
    }
    if (skipSave.current) {
      skipSave.current = false;
      return;
    }
    saveProgress(game);
  }, [game]);

  useEffect(() => {
    game.badges
      .filter((b) => !seenBadges.current.has(b))
      .forEach((b) => {
        seenBadges.current.add(b);
        notify(c.minigames.badgeToast.replace('{nama}', b));
      });
  }, [game.badges, notify]);

  useEffect(() => {
    if (boss.run.status === 'success') committed.current = true;
  }, [boss.run.status]);

  useEffect(() => {
    const resize = () => setScale(Math.min(innerWidth / 1280, innerHeight / 720));
    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);

  // Browser hanya mengizinkan layar penuh setelah ada klik/tombol dari pemain.
  useEffect(() => {
    const enter = (e: Event) => {
      if (e instanceof KeyboardEvent && e.key === 'Escape') return;
      if (document.fullscreenElement) return;
      document.documentElement.requestFullscreen?.().catch(() => {});
    };
    window.addEventListener('click', enter, true);
    window.addEventListener('keydown', enter, true);
    return () => {
      window.removeEventListener('click', enter, true);
      window.removeEventListener('keydown', enter, true);
    };
  }, []);

  const resume = () => {
    setScreen(heldScreen || 'map');
    setHeldScreen(null);
  };

  const back = () => {
    const destination = returns.current[screen] || 'menu';
    setScreen(destination);
    if (destination === heldScreen) setHeldScreen(null);
  };

  const go = (next: Screen) => {
    if (next === 'pause') {
      if (!heldScreen) setHeldScreen(screen);
      setScreen('pause');
      return;
    }
    if (next === 'archive' || next === 'settings') {
      returns.current[next] = screen;
      setScreen(next);
      return;
    }
    if (next === 'minigame1' || next === 'minigame2' || next === 'boss') {
      baseline.current = game;
      committed.current = false;
    }
    if (next === 'minigame1') setGame((g) => ({ ...g, mapHintCost: 0 }));
    if (next === 'dialog' && !game.gajahMet) setGame((g) => ({ ...g, gajahMet: true }));
    setHeldScreen(null);
    if (next === 'boss') {
      boss.enter();
      return;
    }
    setScreen(next);
  };

  const leave = (destination: Screen) => {
    if (!committed.current && baseline.current) {
      const original = baseline.current;
      const current = heldScreen || screen;
      if (current === 'boss' || current === 'feedback') {
        setGame((g) => ({
          ...g,
          bossScore: original.bossScore,
          perfectBonus: original.perfectBonus || 0,
        }));
      }
      if (current === 'minigame1') {
        setGame((g) => ({
          ...g,
          minigame1Score: original.minigame1Score,
          mapHintCost: original.mapHintCost || 0,
        }));
      }
    }
    setHeldScreen(null);
    setScreen(destination);
  };

  const erase = () => {
    clearProgress();
    clearNotifications();
    skipSave.current = true;
    seenBadges.current.clear();
    setGame({
      ...initial,
      perfectBonus: 0,
      mapHintCost: 0,
      hasProgress: false,
      prologSeen: false,
      gajahMet: false,
      earnedStars: 0,
    });
    baseline.current = null;
    setHeldScreen(null);
    setScreen('menu');
  };

  const finishMiniGame = (id: 'minigame1' | 'minigame2', score: number, badge?: string) => {
    committed.current = true;
    const gained = score - (id === 'minigame1' ? game.minigame1Score : game.minigame2Score);
    setGame((g) => ({
      ...g,
      [id === 'minigame1' ? 'minigame1Score' : 'minigame2Score']: score,
      badges: badge && !g.badges.includes(badge) ? [...g.badges, badge] : g.badges,
    }));
    if (gained > 0) notify(c.trowulan.reward.replace('{pp}', String(gained)));
  };

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (loading || portrait) {
        e.preventDefault();
        e.stopImmediatePropagation();
        return;
      }
      if (e.key !== 'Escape' || e.repeat || document.querySelector('[data-confirmation]')) return;
      if (screen === 'challenge' || screen === 'leaderboard') return;
      if (screen === 'pause') {
        e.preventDefault();
        e.stopImmediatePropagation();
        resume();
        return;
      }
      if (['explore', 'minigame1', 'minigame2', 'boss', 'feedback'].includes(screen)) {
        e.preventDefault();
        e.stopImmediatePropagation();
        go('pause');
        return;
      }
      if (Array.from(document.querySelectorAll('[role="dialog"]')).some((el) => !el.closest('[inert]'))) return;
      if (['archive', 'settings'].includes(screen)) {
        e.preventDefault();
        e.stopImmediatePropagation();
        back();
      } else if (screen === 'dialog') go('explore');
      else if (screen === 'knowledge') go('dialog');
      else if (screen !== 'menu' && screen !== 'result') go('menu');
    };
    window.addEventListener('keydown', key, true);
    return () => window.removeEventListener('keydown', key, true);
  });

  const renderScreen = (current: Screen): ReactNode => {
    switch (current) {
      case 'menu':
        return (
          <MenuScreen
            go={go}
            seen={!!game.prologSeen}
            saved={!!game.hasProgress}
            resume={() => {
              const saved = loadProgress(initial);
              if (saved) {
                setGame({
                  ...initial,
                  ...saved,
                  unlockedLocations: saved.unlockedLocations?.length
                    ? saved.unlockedLocations
                    : initial.unlockedLocations,
                });
              }
              setScreen('map');
            }}
          />
        );
      case 'challenge':
      case 'leaderboard':
        return <Challenge key={current} boardOnly={current === 'leaderboard'} back={() => go('menu')} />;
      case 'mission2':
      case 'mission3':
      case 'mission4': {
        const missionId: MissionId =
          current === 'mission2' ? 'tuban' : current === 'mission3' ? 'brantas' : 'bejijong';
        return (
          <ExtraMission
            missionId={missionId}
            onBack={() => go('map')}
            onComplete={(id, ppEarned, badge, stars) => {
              setGame((g) => ({
                ...g,
                extraStars: { ...g.extraStars, [id]: Math.max(stars, g.extraStars?.[id] ?? 0) },
                pp: g.missionsCompleted.includes(id) ? g.pp : g.pp + ppEarned,
                missionsCompleted: g.missionsCompleted.includes(id)
                  ? g.missionsCompleted
                  : [...g.missionsCompleted, id],
                badges: g.badges.includes(badge) ? g.badges : [...g.badges, badge],
              }));
            }}
          />
        );
      }
      case 'prolog':
        return (
          <PrologScreen
            reduced={game.settings.reduceMotion}
            done={() => {
              setGame((g) => ({ ...g, prologSeen: true }));
              go('character');
            }}
          />
        );
      case 'character':
        return (
          <CharacterScreen
            game={game}
            go={go}
            begin={(name, char) => {
              setGame((g) => ({
                ...g,
                hasProgress: true,
                playerName: name,
                playerCharacter: char,
                hints: char === 'pelajar' ? 2 : 1,
                hearts: char === 'bhayangkara' ? 4 : 3,
              }));
              go('map');
            }}
          />
        );
      case 'map':
        return <MapScreen game={game} go={go} />;
      case 'explore':
      case 'dialog':
      case 'knowledge':
        return (
          <Trowulan
            game={game}
            screen={current}
            go={go}
            ask={(id) =>
              setGame((g) => (g.topicsAsked.includes(id) ? g : { ...g, topicsAsked: [...g.topicsAsked, id] }))
            }
            discover={(id) => {
              if (game.artifactsFound.includes(id)) return;
              setGame((g) => {
                const artifactsFound = [...new Set([...g.artifactsFound, id])];
                const all = c.trowulan.discoveries.every((d) => artifactsFound.includes(d.id));
                return {
                  ...g,
                  artifactsFound,
                  badges: all && !g.badges.includes(c.trowulan.badge) ? [...g.badges, c.trowulan.badge] : g.badges,
                };
              });
              notify(
                `${c.trowulan.discovered}: ${c.trowulan.discoveries.find((d) => d.id === id)?.title || ''}`
              );
              notify(c.trowulan.reward.replace('{pp}', game.playerCharacter === 'saudagar' ? '15' : '10'));
            }}
            saveCard={() => {
              setGame((g) =>
                g.cardsCollected.includes('sumpah-palapa')
                  ? g
                  : { ...g, cardsCollected: [...g.cardsCollected, 'sumpah-palapa'] }
              );
              go('minigame1');
            }}
          />
        );
      case 'minigame1':
        return (
          <MinigameMap
            game={game}
            menu={() => go('pause')}
            next={() => go('minigame2')}
            spendHint={() =>
              setGame((g) => (g.pp < 3 ? g : { ...g, mapHintCost: Math.min(6, (g.mapHintCost || 0) + 3) }))
            }
            finish={(score, badge) => finishMiniGame('minigame1', score, badge)}
          />
        );
      case 'minigame2':
        return (
          <MinigameTimeline
            game={game}
            menu={() => go('pause')}
            next={() => go('boss')}
            finish={(score, badge) => finishMiniGame('minigame2', score, badge)}
          />
        );
      case 'boss':
      case 'feedback':
      case 'result':
        return (
          <BossMission
            game={game}
            run={boss.run}
            screen={current}
            go={go}
            start={boss.start}
            answer={boss.answer}
            hint={boss.hint}
            next={boss.next}
          />
        );
      case 'pause':
        return <Pause resume={resume} go={go} leave={leave} />;
      case 'archive':
        return <Archive game={game} back={back} />;
      case 'settings':
        return (
          <SettingsScreen
            settings={game.settings}
            update={(settings) => setGame((g) => ({ ...g, settings }))}
            go={go}
            back={back}
            erase={erase}
          />
        );
      default:
        return <PlaceholderScreen go={go} />;
    }
  };

  return (
    <MotionContext.Provider value={reduced}>
      <main className="flex h-dvh w-full items-center justify-center overflow-hidden bg-[#0e1420]">
        <div
          data-screen={screen}
          className={`game-stage ${reduced ? 'reduce-motion' : ''} ${game.settings.textSize === 'large' ? 'large-text' : ''} relative h-[720px] w-[1280px] shrink-0 overflow-hidden text-[#fff6dc]`}
          style={{ transform: `scale(${scale})`, '--stage-scale': scale } as CSSProperties}
        >
          <World />
          <div
            inert={heldScreen !== null || loading || portrait}
            aria-hidden={heldScreen !== null || loading || portrait ? true : undefined}
            className={`absolute inset-0 z-0 ${heldScreen ? 'paused-scene' : ''}`}
          >
            <SuspendedContext.Provider value={heldScreen !== null}>
              {renderScreen(heldScreen || screen)}
            </SuspendedContext.Provider>
          </div>
          {heldScreen && (
            <div inert={loading || portrait} className="absolute inset-0 z-50">
              {renderScreen(screen)}
            </div>
          )}
          <ScreenDissolve screen={screen} reduced={reduced} />
          <ToastViewport />
          {loading && <LoadingScreen progress={progress} tip={tip} />}
        </div>
        <PortraitNotice visible={portrait} />
      </main>
    </MotionContext.Provider>
  );
}