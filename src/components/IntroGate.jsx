import { useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Sparkles } from 'lucide-react';
import { GATE_CONTENT, SITE_CONFIG } from '../data/content';
import { useAudio } from '../context/AudioContext';
import { APP_STAGES, useStage } from '../context/StageContext';
import ModakIcon from './ModakIcon';

export default function IntroGate() {
  const { startMusic, playPop, beatDurationMs } = useAudio();
  const { setAppStage, personalization } = useStage();
  const [opening, setOpening] = useState(false);

  const pulseSec = ((beatDurationMs || 833) / 1000) * 2.5;

  const handleOpen = () => {
    if (opening) return;
    setOpening(true);
    startMusic();
    playPop();

    try {
      confetti({
        particleCount: 36,
        spread: 68,
        origin: { y: 0.52 },
        colors: ['#FF6F9F', '#FFB3CC', '#E8457E', '#FFFFFF', '#FFD6E4'],
      });
    } catch {
      // Ignore confetti errors in headless/restricted environments
    }

    setTimeout(() => {
      setAppStage(APP_STAGES.STORY);
    }, 650);
  };

  return (
    <motion.section
      initial={{ opacity: 1 }}
      animate={opening ? { opacity: 0, scale: 1.06 } : { opacity: 1, scale: 1 }}
      transition={{ duration: 0.65, ease: 'easeInOut' }}
      className="relative z-20 flex min-h-[100dvh] w-full flex-col items-center justify-center px-6 py-10 text-center"
    >
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="glass-card-strong relative flex w-full max-w-md flex-col items-center rounded-[2rem] px-7 py-11 sm:px-10 sm:py-14"
      >
        <span className="mb-5 inline-flex items-center gap-1.5 rounded-full bg-[#FFF5F8] px-4 py-1.5 text-xs font-medium tracking-wide text-[#E8457E] ring-1 ring-[#FFB3CC]/60">
          <Sparkles className="h-3.5 w-3.5" />
          {GATE_CONTENT.badge}
        </span>

        {/* Pulsing Hero Heart + Steaming Pink Modak + Peeking Sticker */}
        <div className="relative my-4 flex items-center justify-center">
          <motion.div
            animate={{ y: [0, -4, 0], rotate: [-4, 4, -4] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute -left-12 -bottom-1 z-20 sm:-left-14"
          >
            <ModakIcon className="h-14 w-14 sm:h-16 sm:w-16" steaming />
          </motion.div>
          <motion.img
            src={SITE_CONFIG.stickers.full}
            alt={personalization.name}
            animate={{ rotate: [-5, 7, -5], y: [0, -5, 0] }}
            transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
            className="sticker-glow pointer-events-none absolute -right-14 -top-4 h-24 w-24 select-none sm:-right-16 sm:h-28 sm:w-28"
          />
          <motion.button
            type="button"
            onClick={handleOpen}
            aria-label="Tap heart to open surprise"
            animate={{ scale: [1, 1.08, 1, 1.12, 1] }}
            transition={{ duration: pulseSec, repeat: Infinity, ease: 'easeInOut' }}
            whileTap={{ scale: 0.9 }}
            className="group relative z-10 flex h-28 w-28 cursor-pointer items-center justify-center rounded-full bg-gradient-to-br from-[#FFD6E4]/80 to-[#FFB3CC]/70 shadow-[0_0_40px_rgba(255,111,159,0.4)] focus:outline-none focus-visible:ring-4 focus-visible:ring-[#FF6F9F]"
          >
            <span className="absolute inset-0 animate-ping rounded-full bg-[#FF6F9F]/25" />
            <svg
              viewBox="0 0 64 64"
              className="h-16 w-16 drop-shadow-[0_6px_12px_rgba(232,69,126,0.35)] transition-transform duration-300 group-hover:scale-110"
            >
              <defs>
                <linearGradient id="gateHeart" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FF85B0" />
                  <stop offset="100%" stopColor="#E8457E" />
                </linearGradient>
              </defs>
              <path
                d="M32 55 C32 55 9 40 9 23 C9 15 15 9 22 9 C26.5 9 30.3 11.4 32 14.8 C33.7 11.4 37.5 9 42 9 C49 9 55 15 55 23 C55 40 32 55 32 55 Z"
                fill="url(#gateHeart)"
              />
            </svg>
          </motion.button>
        </div>

        <h1 className="font-romantic mt-4 text-2xl font-bold leading-snug text-[#5A3A46] sm:text-3xl">
          {GATE_CONTENT.heading}
        </h1>

        <p className="font-marathi mt-2 text-base font-medium text-[#E8457E]">
          {GATE_CONTENT.marathiTease}
        </p>

        <motion.button
          type="button"
          onClick={handleOpen}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          className="pink-glow-btn mt-7 min-h-[50px] w-full max-w-[240px] cursor-pointer rounded-full px-7 py-3.5 text-base font-semibold tracking-wide text-white focus:outline-none focus-visible:ring-4 focus-visible:ring-[#FFB3CC]"
        >
          {GATE_CONTENT.cta}
        </motion.button>

        <p className="mt-5 text-xs text-[#5A3A46]/70">{GATE_CONTENT.hint}</p>
      </motion.div>
    </motion.section>
  );
}

