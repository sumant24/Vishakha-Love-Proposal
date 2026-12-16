import { useEffect } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AudioProvider, useAudio } from './context/AudioContext';
import { APP_STAGES, StageProvider, useStage } from './context/StageContext';
import { SITE_CONFIG } from './data/content';
import { useReducedMotion } from './hooks/useReducedMotion';
import BackgroundHearts from './components/BackgroundHearts';
import CursorTrail from './components/CursorTrail';
import MusicToggle from './components/MusicToggle';
import ScrollProgress from './components/ScrollProgress';
import IntroGate from './components/IntroGate';
import Hero from './components/sections/Hero';
import ConstellationStory from './components/sections/ConstellationStory';
import MemoriesGallery from './components/sections/MemoriesGallery';
import LiveCounter from './components/sections/LiveCounter';
import LoveReasons from './components/sections/LoveReasons';
import LoveLetter from './components/sections/LoveLetter';
import CatchHeartsGame from './components/sections/CatchHeartsGame';
import MemoryStoryMode from './components/sections/MemoryStoryMode';
import ProposalSection from './components/sections/ProposalSection';
import CelebrationOverlay from './components/CelebrationOverlay';

gsap.registerPlugin(ScrollTrigger);

function ProposalExperience() {
  const { appStage, setAppStage, setAcceptedAt, noDodgeCount, personalization } = useStage();
  const { playPop, setMusicIntensity } = useAudio();
  const reducedMotion = useReducedMotion();

  const isInStoryOrProposal =
    appStage === APP_STAGES.STORY || appStage === APP_STAGES.PROPOSAL;

  // Smooth inertia scroll via Lenis synced with GSAP ScrollTrigger
  useEffect(() => {
    if (!isInStoryOrProposal || reducedMotion) return undefined;

    const lenis = new Lenis({
      duration: 1.15,
      smoothWheel: true,
      touchMultiplier: 1.4,
    });

    const onLenisScroll = () => ScrollTrigger.update();
    lenis.on('scroll', onLenisScroll);

    const tick = (time) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, [isInStoryOrProposal, reducedMotion]);

  // Update document title dynamically when ?name= is customized
  useEffect(() => {
    document.title = `For my Ukadicha Modak 💖 (${personalization.name})`;
  }, [personalization.name]);

  const handleAcceptProposal = () => {
    playPop();
    setMusicIntensity('duck');
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate([45, 35, 80]);
    }

    const nowIso = new Date().toISOString();
    setAcceptedAt(nowIso);
    setAppStage(APP_STAGES.CELEBRATING);

    // Distinct one-time YES alert via serverless endpoint (globally locked by yes-alert-sent)
    try {
      if (sessionStorage.getItem('love_proposal_yes_sent') !== 'true') {
        const endpoint = SITE_CONFIG.shareMomentEndpoint || '/api/share-moment';
        fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            eventType: 'yes',
            name: personalization.name,
            acceptedAt: nowIso,
            noDodgeCount,
          }),
        })
          .then((res) => {
            if (res.ok) {
              try {
                sessionStorage.setItem('love_proposal_yes_sent', 'true');
              } catch {
                // ignore
              }
            }
          })
          .catch(() => {});
      }
    } catch {
      // ignore
    }

    // Optional instant notification webhook (e.g. Formspree / Firebase endpoint)
    if (SITE_CONFIG.yesNotificationWebhook) {
      fetch(SITE_CONFIG.yesNotificationWebhook, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event: 'PROPOSAL_ACCEPTED',
          name: personalization.name,
          acceptedAt: nowIso,
        }),
      }).catch(() => {});
    }
  };

  return (
    <div className="relative min-h-[100dvh] w-full overflow-x-clip">
      <BackgroundHearts />
      <CursorTrail />
      <MusicToggle />

      {appStage === APP_STAGES.GATE && <IntroGate />}

      {isInStoryOrProposal && (
        <>
          <ScrollProgress />
          <main>
            <Hero />
            <ConstellationStory />
            <MemoriesGallery />
            <LiveCounter />
            <LoveReasons />
            <LoveLetter />
            <CatchHeartsGame />
            <MemoryStoryMode />
            <ProposalSection onAccept={handleAcceptProposal} />
          </main>
        </>
      )}

      {(appStage === APP_STAGES.CELEBRATING || appStage === APP_STAGES.FINAL) && (
        <CelebrationOverlay />
      )}
    </div>
  );
}

export default function App() {
  return (
    <StageProvider>
      <AudioProvider>
        <ProposalExperience />
      </AudioProvider>
    </StageProvider>
  );
}

