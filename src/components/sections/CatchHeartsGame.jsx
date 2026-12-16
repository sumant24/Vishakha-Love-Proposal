import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Sparkles } from 'lucide-react';
import { MINI_GAME_CONTENT, SITE_CONFIG } from '../../data/content';
import { useAudio } from '../../context/AudioContext';
import { APP_STAGES, useStage } from '../../context/StageContext';

function createHeartTarget(id, forceBonus = false) {
  const isBonus = forceBonus || Math.random() > 0.78;
  return {
    id,
    x: 12 + Math.random() * 76,
    y: 16 + Math.random() * 68,
    scale: isBonus ? 1.08 : 0.95 + Math.random() * 0.25,
    emoji: Math.random() > 0.3 ? '💖' : '💕',
    isBonus,
    points: isBonus ? 2 : 1,
  };
}

export default function CatchHeartsGame() {
  const { playPop, playSparkle } = useAudio();
  const { miniGameUnlocked, setMiniGameUnlocked, setAppStage } = useStage();
  const [caught, setCaught] = useState(0);
  const [popEffects, setPopEffects] = useState([]);
  const [hearts, setHearts] = useState(() => [
    createHeartTarget('h1', false),
    createHeartTarget('h2', false),
    createHeartTarget('h3', true),
    createHeartTarget('h4', false),
  ]);

  const caughtIdsRef = useRef(new Set());
  const unlockedTriggeredRef = useRef(false);

  // Gently drift active hearts every 2.2s so they are playful yet easy to tap
  useEffect(() => {
    if (miniGameUnlocked) return undefined;
    const timer = setInterval(() => {
      setHearts((prev) =>
        prev.map((h) => ({
          ...h,
          x: 12 + Math.random() * 76,
          y: 16 + Math.random() * 68,
        }))
      );
    }, 2200);
    return () => clearInterval(timer);
  }, [miniGameUnlocked]);

  const unlockProposal = () => {
    if (unlockedTriggeredRef.current) return;
    unlockedTriggeredRef.current = true;
    setMiniGameUnlocked(true);
    setAppStage(APP_STAGES.PROPOSAL);
    playSparkle();
    try {
      confetti({
        particleCount: 48,
        spread: 78,
        origin: { y: 0.65 },
        colors: ['#FF6F9F', '#FFB3CC', '#E8457E', '#FFFFFF'],
      });
    } catch {
      // ignore
    }
    setTimeout(() => {
      document.getElementById('proposal-section')?.scrollIntoView({ behavior: 'smooth' });
    }, 380);
  };

  // Unlock cleanly via effect rather than inside setState updater
  useEffect(() => {
    if (caught >= MINI_GAME_CONTENT.targetCount && !miniGameUnlocked) {
      const t = setTimeout(unlockProposal, 280);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [caught, miniGameUnlocked]);

  const handleCatchHeart = (heart, e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (miniGameUnlocked) return;
    if (caughtIdsRef.current.has(heart.id)) return;
    caughtIdsRef.current.add(heart.id);

    playPop();

    const popId = `${heart.id}-${Date.now()}`;
    setPopEffects((prev) => [
      ...prev.slice(-6),
      { id: popId, x: heart.x, y: heart.y, label: heart.isBonus ? '+2 💖✨' : '+1 💖' },
    ]);
    setTimeout(() => {
      setPopEffects((prev) => prev.filter((p) => p.id !== popId));
    }, 650);

    setCaught((prev) => Math.min(MINI_GAME_CONTENT.targetCount, prev + heart.points));

    const nextId = `h-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setHearts((prev) =>
      prev.map((h) => (h.id === heart.id ? createHeartTarget(nextId) : h))
    );
  };

  const milestoneText =
    caught >= 10
      ? MINI_GAME_CONTENT.milestones[10]
      : caught >= 9
      ? MINI_GAME_CONTENT.milestones[9]
      : caught >= 6
      ? MINI_GAME_CONTENT.milestones[6]
      : caught >= 3
      ? MINI_GAME_CONTENT.milestones[3]
      : MINI_GAME_CONTENT.milestones[0];

  return (
    <section className="relative z-20 px-5 py-20">
      <div className="mx-auto max-w-xl text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          className="glass-card-strong rounded-[2rem] p-6 sm:p-9"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF5F8] px-4 py-1 text-xs font-semibold text-[#E8457E] ring-1 ring-[#FFB3CC]">
            <Sparkles className="h-3.5 w-3.5" /> Mini-Game Unlock
          </span>

          <h2 className="font-romantic mt-3 text-2xl font-bold text-[#5A3A46] sm:text-3xl">
            {MINI_GAME_CONTENT.heading}
          </h2>
          <p className="mt-2 text-sm text-[#5A3A46]/75">{MINI_GAME_CONTENT.subtext}</p>

          {/* Progress Bar */}
          <div className="mt-5">
            <div className="mb-2 flex items-center justify-between text-xs font-semibold text-[#E8457E]">
              <span>{milestoneText}</span>
              <span>
                {Math.min(caught, MINI_GAME_CONTENT.targetCount)} / {MINI_GAME_CONTENT.targetCount}
              </span>
            </div>
            <div className="h-3 w-full overflow-hidden rounded-full bg-[#FFD6E4]/65">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-[#FF85B0] to-[#E8457E]"
                animate={{
                  width: `${Math.min(100, (caught / MINI_GAME_CONTENT.targetCount) * 100)}%`,
                }}
                transition={{ type: 'spring', stiffness: 180, damping: 20 }}
              />
            </div>
          </div>

          {/* Interactive Playfield */}
          {!miniGameUnlocked ? (
            <>
              <div
                className="relative mt-6 h-64 w-full overflow-hidden rounded-3xl border border-[#FFB3CC]/60 bg-gradient-to-b from-white/90 to-[#FFF5F8]/95 shadow-inner sm:h-72"
                style={{ touchAction: 'manipulation' }}
              >
                {hearts.map((heart) => (
                  <motion.button
                    key={heart.id}
                    type="button"
                    onPointerDown={(e) => handleCatchHeart(heart, e)}
                    onClick={(e) => handleCatchHeart(heart, e)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        handleCatchHeart(heart, e);
                      }
                    }}
                    initial={{ scale: 0.4, opacity: 0, left: `${heart.x}%`, top: `${heart.y}%` }}
                    animate={{
                      left: `${heart.x}%`,
                      top: `${heart.y}%`,
                      scale: heart.scale,
                      opacity: 1,
                    }}
                    transition={{
                      left: { duration: 1.8, ease: 'easeInOut' },
                      top: { duration: 1.8, ease: 'easeInOut' },
                      scale: { duration: 0.25 },
                      opacity: { duration: 0.25 },
                    }}
                    whileHover={{ scale: heart.scale * 1.15 }}
                    whileTap={{ scale: 1.35 }}
                    aria-label="Catch floating heart"
                    style={{ touchAction: 'manipulation' }}
                    className={`absolute z-20 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6F9F] sm:h-16 sm:w-16 ${
                      heart.isBonus
                        ? 'bg-[#FFD6E4]/85 ring-2 ring-[#E8457E]/70 shadow-[0_0_16px_rgba(232,69,126,0.4)]'
                        : 'bg-white/40 text-3xl hover:bg-white/75 sm:text-4xl'
                    }`}
                  >
                    {heart.isBonus ? (
                      <img
                        src={SITE_CONFIG.stickers.small}
                        alt="Bonus sticker (+2)"
                        className="sticker-glow pointer-events-none h-11 w-11 object-contain sm:h-12 sm:w-12"
                      />
                    ) : (
                      <span className="pointer-events-none drop-shadow-[0_4px_10px_rgba(255,111,159,0.45)]">
                        {heart.emoji}
                      </span>
                    )}
                  </motion.button>
                ))}

                <AnimatePresence>
                  {popEffects.map((pop) => (
                    <motion.span
                      key={pop.id}
                      initial={{ opacity: 1, y: 0, scale: 0.8 }}
                      animate={{ opacity: 0, y: -32, scale: 1.25 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.55 }}
                      style={{ left: `${pop.x}%`, top: `${pop.y}%` }}
                      className="pointer-events-none absolute z-30 -translate-x-1/2 -translate-y-1/2 text-sm font-bold text-[#E8457E]"
                    >
                      {pop.label}
                    </motion.span>
                  ))}
                </AnimatePresence>
              </div>

              <button
                type="button"
                onClick={unlockProposal}
                className="mt-4 cursor-pointer text-xs font-medium text-[#5A3A46]/65 underline decoration-[#FFB3CC] underline-offset-4 transition-colors hover:text-[#E8457E]"
              >
                Can&apos;t wait? Unlock the question now ✨
              </button>
            </>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mt-6 rounded-2xl bg-[#FFF5F8] px-5 py-6 ring-1 ring-[#FFB3CC]"
            >
              <p className="font-romantic text-xl font-bold text-[#E8457E]">
                All 10 Hearts Caught! 💖
              </p>
              <p className="mt-1 text-sm text-[#5A3A46]">
                Scroll just a tiny bit below for the question...
              </p>
            </motion.div>
          )}
        </motion.div>
      </div>
    </section>
  );
}
