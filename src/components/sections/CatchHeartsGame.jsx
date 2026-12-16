import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Sparkles } from 'lucide-react';
import { MINI_GAME_CONTENT, SITE_CONFIG } from '../../data/content';
import { useAudio } from '../../context/AudioContext';
import { APP_STAGES, useStage } from '../../context/StageContext';
import ModakIcon from '../ModakIcon';

function createModakTarget(id, forceBonus = false) {
  const isBonus = forceBonus || Math.random() > 0.8;
  return {
    id,
    x: 12 + Math.random() * 76,
    y: 16 + Math.random() * 54,
    scale: isBonus ? 1.08 : 0.95 + Math.random() * 0.25,
    isBonus,
    points: isBonus ? 2 : 1,
  };
}

export default function CatchHeartsGame() {
  const { playPop, playSparkle } = useAudio();
  const { miniGameUnlocked, setMiniGameUnlocked, setAppStage } = useStage();
  const [caught, setCaught] = useState(0);
  const [plateX, setPlateX] = useState(50);
  const [popEffects, setPopEffects] = useState([]);
  const [targets, setTargets] = useState(() => [
    createModakTarget('m1', false),
    createModakTarget('m2', false),
    createModakTarget('m3', true),
    createModakTarget('m4', false),
  ]);

  const caughtIdsRef = useRef(new Set());
  const unlockedTriggeredRef = useRef(false);

  // Gently drift active modaks every 2.2s
  useEffect(() => {
    if (miniGameUnlocked) return undefined;
    const timer = setInterval(() => {
      setTargets((prev) =>
        prev.map((m) => ({
          ...m,
          x: 12 + Math.random() * 76,
          y: 16 + Math.random() * 54,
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

  useEffect(() => {
    if (caught >= MINI_GAME_CONTENT.targetCount && !miniGameUnlocked) {
      const t = setTimeout(unlockProposal, 280);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [caught, miniGameUnlocked]);

  const handleCatchTarget = (target, e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (miniGameUnlocked) return;
    if (caughtIdsRef.current.has(target.id)) return;
    caughtIdsRef.current.add(target.id);

    playPop();
    setPlateX(target.x);

    const popId = `${target.id}-${Date.now()}`;
    setPopEffects((prev) => [
      ...prev.slice(-6),
      { id: popId, x: target.x, y: target.y, label: target.isBonus ? '+2 💖✨' : '+1 🥟' },
    ]);
    setTimeout(() => {
      setPopEffects((prev) => prev.filter((p) => p.id !== popId));
    }, 650);

    setCaught((prev) => Math.min(MINI_GAME_CONTENT.targetCount, prev + target.points));

    const nextId = `m-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setTargets((prev) =>
      prev.map((m) => (m.id === target.id ? createModakTarget(nextId) : m))
    );
  };

  const handleFieldPointerMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const pct = Math.min(88, Math.max(12, ((e.clientX - rect.left) / rect.width) * 100));
    setPlateX(pct);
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
                onPointerMove={handleFieldPointerMove}
                className="relative mt-6 h-68 w-full overflow-hidden rounded-3xl border border-[#FFB3CC]/60 bg-gradient-to-b from-white/90 to-[#FFF5F8]/95 shadow-inner sm:h-76"
                style={{ touchAction: 'manipulation' }}
              >
                {targets.map((target) => (
                  <motion.button
                    key={target.id}
                    type="button"
                    onPointerDown={(e) => handleCatchTarget(target, e)}
                    onClick={(e) => handleCatchTarget(target, e)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        handleCatchTarget(target, e);
                      }
                    }}
                    initial={{ scale: 0.4, opacity: 0, left: `${target.x}%`, top: `${target.y}%` }}
                    animate={{
                      left: `${target.x}%`,
                      top: `${target.y}%`,
                      scale: target.scale,
                      opacity: 1,
                    }}
                    transition={{
                      left: { duration: 1.8, ease: 'easeInOut' },
                      top: { duration: 1.8, ease: 'easeInOut' },
                      scale: { duration: 0.25 },
                      opacity: { duration: 0.25 },
                    }}
                    whileHover={{ scale: target.scale * 1.15 }}
                    whileTap={{ scale: 1.35 }}
                    aria-label={target.isBonus ? 'Catch bonus sticker (+2)' : 'Catch pink modak'}
                    style={{ touchAction: 'manipulation' }}
                    className={`absolute z-20 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6F9F] sm:h-16 sm:w-16 ${
                      target.isBonus
                        ? 'bg-[#FFD6E4]/85 ring-2 ring-[#E8457E]/70 shadow-[0_0_16px_rgba(232,69,126,0.4)]'
                        : 'bg-white/55 ring-1 ring-[#FFD6E4]/80 hover:bg-white/85'
                    }`}
                  >
                    {target.isBonus ? (
                      <img
                        src={SITE_CONFIG.stickers.small}
                        alt="Bonus sticker (+2)"
                        className="sticker-glow pointer-events-none h-11 w-11 object-contain sm:h-12 sm:w-12"
                      />
                    ) : (
                      <ModakIcon className="pointer-events-none h-11 w-11 sm:h-12 sm:w-12" />
                    )}
                  </motion.button>
                ))}

                {/* Cute Modak Basket / Plate Catcher along bottom */}
                <motion.div
                  animate={{ left: `${plateX}%` }}
                  transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                  className="pointer-events-none absolute bottom-2 z-10 flex -translate-x-1/2 flex-col items-center"
                  aria-hidden="true"
                >
                  <div className="flex items-center gap-1 rounded-full border-2 border-[#FFB3CC] bg-white/95 px-4 py-1 shadow-md">
                    <span className="text-sm">🧺</span>
                    <span className="text-[11px] font-semibold text-[#E8457E]">
                      Modak Plate ({caught})
                    </span>
                  </div>
                </motion.div>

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
                All 10 Modaks Caught! 💖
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
