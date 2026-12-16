import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Pause, Play, Sparkles } from 'lucide-react';
import { MEMORY_PHOTOS } from '../../data/photos';
import { useAudio } from '../../context/AudioContext';

export default function MemoryStoryMode() {
  const { playPop } = useAudio();
  const [activeIdx, setActiveIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isInView, setIsInView] = useState(false);

  const current = MEMORY_PHOTOS[activeIdx];
  const isFinalSlide = activeIdx === MEMORY_PHOTOS.length - 1;
  // Longer emotional pause on the final photo right before the proposal
  const slideDurationMs = isFinalSlide ? 6200 : 3800;

  useEffect(() => {
    if (!isInView || isPaused) return undefined;
    const timer = setTimeout(() => {
      setActiveIdx((prev) => (prev + 1) % MEMORY_PHOTOS.length);
    }, slideDurationMs);
    return () => clearTimeout(timer);
  }, [activeIdx, isInView, isPaused, slideDurationMs]);

  const goPrev = () => {
    playPop();
    setActiveIdx((prev) => (prev - 1 + MEMORY_PHOTOS.length) % MEMORY_PHOTOS.length);
  };

  const goNext = () => {
    playPop();
    setActiveIdx((prev) => (prev + 1) % MEMORY_PHOTOS.length);
  };

  return (
    <section className="relative z-10 px-5 py-20">
      <motion.div
        onViewportEnter={() => setIsInView(true)}
        onViewportLeave={() => setIsInView(false)}
        viewport={{ amount: 0.35 }}
        className="mx-auto max-w-md text-center"
      >
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-4 py-1 text-xs font-semibold tracking-wider text-[#E8457E] uppercase ring-1 ring-[#FFD6E4]">
          <Sparkles className="h-3.5 w-3.5" /> Story Recap
        </span>
        <h2 className="font-romantic mt-3 text-3xl font-bold text-[#5A3A46] sm:text-4xl">
          One Last Look Back 💕
        </h2>
        <p className="mt-1.5 text-sm text-[#5A3A46]/75">
          Tap left or right to move through our favourite frames
        </p>

        {/* Instagram-Style Story Frame */}
        <div className="glass-card-strong relative mt-7 overflow-hidden rounded-[2rem] border-2 border-white bg-[#2B1720] shadow-[0_24px_55px_-12px_rgba(232,69,126,0.4)]">
          {/* Thin Segmented Progress Bars */}
          <div className="absolute top-3 right-3 left-3 z-30 flex gap-1">
            {MEMORY_PHOTOS.map((p, idx) => (
              <div
                key={p.id}
                className="h-1 flex-1 overflow-hidden rounded-full bg-white/30"
              >
                {idx < activeIdx ? (
                  <div className="h-full w-full bg-white" />
                ) : idx === activeIdx ? (
                  <motion.div
                    key={`${activeIdx}-${isPaused}-${isInView}`}
                    initial={{ width: '0%' }}
                    animate={isInView && !isPaused ? { width: '100%' } : { width: '0%' }}
                    transition={{ duration: slideDurationMs / 1000, ease: 'linear' }}
                    className="h-full bg-white"
                  />
                ) : null}
              </div>
            ))}
          </div>

          {/* Pause / Play Button */}
          <button
            type="button"
            onClick={() => setIsPaused((p) => !p)}
            aria-label={isPaused ? 'Resume story' : 'Pause story'}
            className="absolute top-7 right-3.5 z-30 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-black/35 text-white backdrop-blur-xs hover:bg-black/50"
          >
            {isPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
          </button>

          {/* Ken Burns Photo Stage */}
          <div className="relative aspect-[3/4.1] w-full overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.div
                key={current.id}
                initial={{ opacity: 0.4, scale: 1 }}
                animate={{ opacity: 1, scale: 1.09 }}
                exit={{ opacity: 0 }}
                transition={{
                  opacity: { duration: 0.45 },
                  scale: { duration: slideDurationMs / 1000, ease: 'easeOut' },
                }}
                className="absolute inset-0"
              >
                <img
                  src={current.src}
                  alt={current.alt}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#3B1826]/90 via-[#3B1826]/15 to-black/25" />
              </motion.div>
            </AnimatePresence>

            {/* Tap Zones (Left / Right) + Swipe support */}
            <motion.div
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.15}
              onDragEnd={(_, info) => {
                if (info.offset.x < -45) goNext();
                else if (info.offset.x > 45) goPrev();
              }}
              className="absolute inset-0 z-20 flex"
            >
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous story photo"
                className="h-full w-1/3 cursor-pointer bg-transparent focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setIsPaused((p) => !p)}
                aria-label="Toggle pause"
                className="h-full w-1/3 cursor-pointer bg-transparent focus:outline-none"
              />
              <button
                type="button"
                onClick={goNext}
                aria-label="Next story photo"
                className="h-full w-1/3 cursor-pointer bg-transparent focus:outline-none"
              />
            </motion.div>

            {/* Fading Caption Overlay */}
            <AnimatePresence mode="wait">
              <motion.div
                key={current.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.5 }}
                className="pointer-events-none absolute right-5 bottom-6 left-5 z-20 text-left text-white"
              >
                <span className="inline-block rounded-full bg-[#FF6F9F]/85 px-3 py-0.5 text-[10px] font-semibold tracking-wider uppercase">
                  {current.date}
                </span>
                <p className="font-handwritten mt-2 text-2xl font-bold leading-snug sm:text-3xl">
                  {current.caption}
                </p>
                <p className="font-marathi mt-1 text-sm font-medium text-[#FFD6E4]">
                  {isFinalSlide
                    ? 'आता फक्त एकच प्रश्न विचारायचा आहे... 💖'
                    : current.marathi}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Accessible Manual Controls */}
        <div className="mt-4 flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous frame"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/85 text-[#E8457E] shadow-sm ring-1 ring-[#FFD6E4] hover:bg-white"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <span className="text-xs font-semibold text-[#5A3A46]/75">
            {activeIdx + 1} / {MEMORY_PHOTOS.length}
          </span>
          <button
            type="button"
            onClick={goNext}
            aria-label="Next frame"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/85 text-[#E8457E] shadow-sm ring-1 ring-[#FFD6E4] hover:bg-white"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </motion.div>
    </section>
  );
}
