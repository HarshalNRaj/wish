import { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { CountdownStage } from './components/CountdownStage';
import { EmeraldSkyCanvas } from './components/EmeraldSkyCanvas';
import { HeroEnvelope } from './components/HeroEnvelope';
import { LetterView } from './components/LetterView';
import { MidnightCountdownCard } from './components/MidnightCountdownCard';
import { DIMPU_PROFILE } from './data/dimpu';
import type { FriendProfile } from './types';
import { ambientMusic } from './utils/ambientAudio';

type ViewMode = 'envelope' | 'countdown' | 'letter';

const TARGET_MIDNIGHT = new Date(2027, 0, 1, 0, 0, 0, 0).getTime();

export default function App() {
  const [isUnlocked, setIsUnlocked] = useState<boolean>(() => Date.now() >= TARGET_MIDNIGHT);
  const [dimpu, setDimpu] = useState<FriendProfile | null>(null);
  const [view, setView] = useState<ViewMode>('envelope');
  const [count, setCount] = useState(3);
  const [isOpening, setIsOpening] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);
  const [lockMessage, setLockMessage] = useState<string | null>(null);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);

  const timersRef = useRef<number[]>([]);
  const noticeTimerRef = useRef<number | null>(null);

  const clearAllTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  // Automatically unlock the instant local clock reaches 12:00:00 AM on January 1, 2027
  useEffect(() => {
    const checkMidnight = () => {
      if (Date.now() >= TARGET_MIDNIGHT) {
        setIsUnlocked(true);
        setLockMessage(null);
      }
    };

    checkMidnight();
    const interval = window.setInterval(checkMidnight, 1000);
    return () => {
      window.clearInterval(interval);
      clearAllTimers();
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
      ambientMusic.stop();
    };
  }, []);

  const loadDimpuProfile = async (): Promise<FriendProfile> => {
    try {
      const res = await fetch('/api/friends/dimpu');
      if (res.ok) {
        return (await res.json()) as FriendProfile;
      }
    } catch {
      // Static hosts (e.g., GitHub Pages) use bundled approved profile
    }
    return DIMPU_PROFILE;
  };

  const toggleMusic = () => {
    if (isMusicPlaying) {
      ambientMusic.stop();
      setIsMusicPlaying(false);
    } else {
      ambientMusic.start();
      setIsMusicPlaying(true);
    }
  };

  const handleOpenEnvelope = () => {
    if (isOpening || view !== 'envelope') return;

    // Strictly locked until 12:00:00 AM on January 1, 2027
    if (Date.now() < TARGET_MIDNIGHT) {
      setShakeKey((k) => k + 1);
      setLockMessage('Patience ✨ Opens right at 12:00 AM on Jan 1, 2027');
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
      noticeTimerRef.current = window.setTimeout(() => {
        setLockMessage(null);
      }, 3200);
      return;
    }

    clearAllTimers();
    setIsOpening(true);
    setLockMessage(null);

    void loadDimpuProfile().then((profile) => setDimpu(profile));

    // Gatefold double-door split + portal bloom -> 3 → 2 → 1 reveal
    timersRef.current.push(
      window.setTimeout(() => {
        setIsOpening(false);
        setCount(3);
        setView('countdown');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }, 850),
    );
    timersRef.current.push(window.setTimeout(() => setCount(2), 1710));
    timersRef.current.push(window.setTimeout(() => setCount(1), 2570));
    timersRef.current.push(
      window.setTimeout(() => {
        setView('letter');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }, 3430),
    );
  };

  const handleBackToEnvelope = () => {
    clearAllTimers();
    setView('envelope');
    setIsOpening(false);
    setCount(3);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden text-[#F4F3EE]">
      <EmeraldSkyCanvas />

      {/* Minimal floating top-right Music toggle */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-30 flex justify-end px-5 py-4 sm:px-7">
        <button
          type="button"
          onClick={toggleMusic}
          aria-pressed={isMusicPlaying}
          className="pointer-events-auto inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-full border border-[#DFC484]/28 bg-[#061811]/72 px-4 py-2 text-[11px] font-medium tracking-[0.16em] text-[#F4F3EE] backdrop-blur-md transition-colors hover:border-[#DFC484]/65 hover:text-[#F2DFB0]"
        >
          {isMusicPlaying ? (
            <Volume2 className="h-3.5 w-3.5 text-[#DFC484]" aria-hidden="true" />
          ) : (
            <VolumeX className="h-3.5 w-3.5 text-[#A9C2B5]" aria-hidden="true" />
          )}
          {isMusicPlaying ? 'PAUSE MUSIC' : 'PLAY MUSIC'}
        </button>
      </div>

      {view === 'envelope' && (
        <main className="relative z-10 flex min-h-screen flex-col items-center justify-center px-4 py-12 text-center sm:px-6">
          <MidnightCountdownCard isUnlocked={isUnlocked} />

          <h1 className="animate-quote-glow mt-9 max-w-[640px] font-display text-[44px] font-medium leading-[1.06] tracking-tight text-[#F4F3EE] sm:text-[58px] md:text-[66px]">
            Here’s to a bright
            <br />
            new year and the
            <br />
            good memories ahead.
          </h1>

          <div className="mt-9">
            <HeroEnvelope
              recipientName="Dimpu"
              title="A Note For You"
              subtitle={isUnlocked ? 'Click to open your note' : 'Sealed until 12:00 AM'}
              isLocked={!isUnlocked}
              isOpening={isOpening}
              shakeKey={shakeKey}
              lockMessage={lockMessage}
              actionDisabled={isOpening}
              onAction={handleOpenEnvelope}
            />
          </div>
        </main>
      )}

      {view === 'countdown' && (
        <main className="relative z-10 flex min-h-screen flex-col items-center justify-center">
          <CountdownStage count={count} />
        </main>
      )}

      {view === 'letter' && (
        <main className="relative z-10 flex min-h-screen flex-col items-center">
          <LetterView profile={dimpu ?? DIMPU_PROFILE} onBack={handleBackToEnvelope} />
        </main>
      )}
    </div>
  );
}
