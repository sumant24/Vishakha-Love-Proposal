import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Sparkles } from 'lucide-react';
import { HERO_CONTENT, SITE_CONFIG } from '../../data/content';
import { useStage } from '../../context/StageContext';
import { useAudio } from '../../context/AudioContext';

export default function Hero() {
  const { personalization } = useStage();
  const { playSparkle } = useAudio();
  const [typedLength, setTypedLength] = useState(0);
  const [easterEggOpen, setEasterEggOpen] = useState(false);

  const subtitle = HERO_CONTENT.subtitle;

  useEffect(() => {
    if (typedLength >= subtitle.length) return undefined;
    const timer = setTimeout(() => {
      setTypedLength((prev) => prev + 1);
    }, 38);
    return () => clearTimeout(timer);
  }, [typedLength, subtitle.length]);

  const toggleEasterEgg = () => {
    playSparkle();
    setEasterEggOpen((v) => !v);
  };

  return (
    <section className="relative z-10 flex min-h-[100dvh] flex-col items-center justify-center overflow-hidden px-5 py-16 text-center">
      {/* Parallax 3 depth layers of floating hearts */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {/* Back layer (small + blurred) */}
        <motion.span
          animate={{ y: [0, -18, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-[18%] left-[12%] text-2xl opacity-35 blur-[1.5px]"
        >
          💗
        </motion.span>
        <motion.span
          animate={{ y: [0, 16, 0] }}
          transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-[25%] right-[14%] text-xl opacity-35 blur-[1.5px]"
        >
          🌸
        </motion.span>
        {/* Mid layer */}
        <motion.span
          animate={{ y: [0, -24, 0], rotate: [-6, 6, -6] }}
          transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute bottom-[26%] left-[10%] text-3xl opacity-60 sm:left-[18%]"
        >
          💕
        </motion.span>
        <motion.span
          animate={{ y: [0, 20, 0], rotate: [5, -5, 5] }}
          transition={{ duration: 5.8, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute bottom-[28%] right-[10%] text-3xl opacity-60 sm:right-[18%]"
        >
          ✨
        </motion.span>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 28 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: 'easeOut' }}
        className="relative max-w-2xl"
      >
        {/* Interactive Easter Egg Heart */}
        <motion.button
          type="button"
          onClick={toggleEasterEgg}
          whileHover={{ scale: 1.12, rotate: [0, -8, 8, 0] }}
          whileTap={{ scale: 0.92 }}
          aria-label="Reveal hidden romantic message"
          className="mx-auto mb-5 flex h-16 w-16 cursor-pointer items-center justify-center rounded-full bg-white/80 shadow-[0_8px_28px_rgba(255,111,159,0.28)] ring-2 ring-[#FFD6E4] backdrop-blur-md"
        >
          <span className="text-3xl">💌</span>
        </motion.button>

        <p className="mb-3 text-xs font-medium tracking-widest text-[#E8457E]/80 uppercase">
          {HERO_CONTENT.easterEggPrompt}
        </p>

        <AnimatePresence>
          {easterEggOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.95 }}
              className="glass-card mx-auto mb-6 max-w-md rounded-2xl px-5 py-3.5 text-sm text-[#5A3A46]"
            >
              <span className="inline-flex items-center gap-1.5 font-medium text-[#E8457E]">
                <Sparkles className="h-4 w-4" /> For {personalization.name}
              </span>
              <p className="mt-1 leading-relaxed">{HERO_CONTENT.easterEggMessage}</p>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-5">
          <div>
            <h1 className="font-handwritten text-5xl font-bold tracking-wide text-[#E8457E] drop-shadow-[0_4px_16px_rgba(255,111,159,0.28)] sm:text-7xl">
              {HERO_CONTENT.greetingPrefix} {personalization.name} 💕
            </h1>
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.75, duration: 0.9 }}
              className="font-handwritten mt-2 text-2xl font-bold text-[#FF6F9F] sm:text-3xl"
            >
              {HERO_CONTENT.petName}{' '}
              <span className="font-marathi text-lg font-semibold text-[#E8457E]/90">
                ({HERO_CONTENT.petNameMarathi})
              </span>
            </motion.p>
          </div>
          <motion.img
            src={SITE_CONFIG.stickers.full}
            alt={personalization.name}
            animate={{ y: [0, -8, 0], rotate: [-3, 4, -3] }}
            transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
            className="sticker-glow h-24 w-24 shrink-0 select-none sm:h-28 sm:w-28"
          />
        </div>

        <p className="font-romantic mx-auto mt-6 min-h-[3.5rem] max-w-lg text-lg leading-relaxed text-[#5A3A46] sm:text-2xl">
          {subtitle.slice(0, typedLength)}
          <span className="ml-0.5 inline-block h-5 w-[2px] animate-pulse bg-[#FF6F9F] align-middle" />
        </p>
      </motion.div>

      {/* Scroll Down Cue */}
      <motion.a
        href="#constellation-story"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, y: [0, 8, 0] }}
        transition={{
          opacity: { delay: 1.2, duration: 0.8 },
          y: { delay: 1.2, duration: 2, repeat: Infinity, ease: 'easeInOut' },
        }}
        className="mt-12 inline-flex flex-col items-center gap-1.5 text-xs font-medium tracking-widest text-[#E8457E]/80 uppercase no-underline"
      >
        <span>{HERO_CONTENT.scrollCue}</span>
        <ChevronDown className="h-5 w-5" />
      </motion.a>
    </section>
  );
}

