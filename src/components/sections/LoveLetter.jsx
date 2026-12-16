import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { LOVE_LETTER_CONTENT } from '../../data/content';
import { useStage } from '../../context/StageContext';
import { useAudio } from '../../context/AudioContext';
import ModakIcon from '../ModakIcon';

export default function LoveLetter() {
  const { personalization } = useStage();
  const { playPop, playTypeTick } = useAudio();
  const [isOpen, setIsOpen] = useState(false);
  const [visibleChars, setVisibleChars] = useState(0);

  const fullBody = LOVE_LETTER_CONTENT.paragraphs.join('\n\n');

  useEffect(() => {
    if (!isOpen) return undefined;
    if (visibleChars >= fullBody.length) return undefined;

    const timer = setTimeout(() => {
      setVisibleChars((c) => c + 1);
      if (visibleChars % 4 === 0) playTypeTick();
    }, 22);
    return () => clearTimeout(timer);
  }, [isOpen, visibleChars, fullBody.length, playTypeTick]);

  const handleOpen = () => {
    if (!isOpen) {
      playPop();
      setIsOpen(true);
    }
  };

  const renderedParagraphs = fullBody.slice(0, visibleChars).split('\n\n');

  return (
    <section className="relative z-10 px-5 py-20">
      <div className="mx-auto max-w-2xl text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7 }}
        >
          <span className="inline-block rounded-full bg-white/80 px-4 py-1 text-xs font-semibold tracking-wider text-[#E8457E] uppercase ring-1 ring-[#FFD6E4]">
            {LOVE_LETTER_CONTENT.eyebrow}
          </span>
          <h2 className="font-marathi mt-3 text-2xl font-bold text-[#E8457E] sm:text-3xl">
            {LOVE_LETTER_CONTENT.marathiHeading}
          </h2>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          onViewportEnter={() => {
            // Auto-open subtly when scrolled into view if desired, or let tap open it
          }}
          className="mt-8"
        >
          {!isOpen ? (
            <motion.button
              type="button"
              onClick={handleOpen}
              whileHover={{ scale: 1.03, y: -4 }}
              whileTap={{ scale: 0.97 }}
              className="glass-card-strong group relative mx-auto flex w-full max-w-md cursor-pointer flex-col items-center justify-center overflow-hidden rounded-3xl px-8 py-14 text-center"
            >
              {/* Envelope flap SVG */}
              <div className="relative mb-5 flex h-24 w-36 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FFE5EF] to-[#FFD6E4] shadow-inner ring-1 ring-[#FFB3CC]">
                <svg viewBox="0 0 140 96" className="h-full w-full">
                  <path
                    d="M4 6 L70 54 L136 6"
                    fill="none"
                    stroke="#FF6F9F"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M4 90 L52 46 M136 90 L88 46"
                    fill="none"
                    stroke="#FFB3CC"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
                {/* Modak wax seal */}
                <span className="absolute flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[#FFF5F8] to-[#FFD6E4] shadow-md ring-2 ring-[#FF6F9F] transition-transform duration-300 group-hover:scale-110">
                  <ModakIcon className="h-9 w-9" />
                </span>
              </div>

              <p className="font-romantic text-xl font-bold text-[#5A3A46]">
                A sealed letter for {personalization.name}
              </p>
              <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-[#FFF5F8] px-4 py-1.5 text-xs font-semibold text-[#E8457E] ring-1 ring-[#FFB3CC]">
                Tap to break the seal ✨
              </span>
            </motion.button>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.65, ease: 'easeOut' }}
              className="glass-card-strong mx-auto rounded-[2rem] bg-white/90 px-7 py-9 text-left sm:px-12 sm:py-12"
            >
              <p className="font-handwritten text-3xl font-bold text-[#E8457E]">
                {LOVE_LETTER_CONTENT.salutation}
              </p>

              <div className="mt-5 min-h-[160px] space-y-4 text-base leading-relaxed text-[#5A3A46] sm:text-[17px]">
                {renderedParagraphs.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
                {visibleChars < fullBody.length && (
                  <span className="inline-block h-4 w-[2px] animate-pulse bg-[#FF6F9F] align-middle" />
                )}
              </div>

              {visibleChars >= fullBody.length && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="mt-7 border-t border-[#FFD6E4] pt-4 text-right"
                >
                  <p className="font-handwritten text-2xl font-bold text-[#E8457E]">
                    {LOVE_LETTER_CONTENT.signOff}
                  </p>
                  {personalization.from && (
                    <p className="font-romantic mt-1 text-base font-semibold text-[#5A3A46]">
                      {personalization.from} 💕
                    </p>
                  )}
                </motion.div>
              )}
            </motion.div>
          )}
        </motion.div>
      </div>
    </section>
  );
}

