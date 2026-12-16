import { useState } from 'react';
import { motion } from 'framer-motion';
import { ACROSTIC_ITEMS, SITE_CONFIG } from '../../data/content';
import { useAudio } from '../../context/AudioContext';

export default function LoveReasons() {
  const { playPop } = useAudio();
  const [flippedIndices, setFlippedIndices] = useState(() => new Set());

  const toggleCard = (idx) => {
    playPop();
    setFlippedIndices((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  return (
    <section className="relative z-10 px-5 py-20">
      <div className="mx-auto max-w-5xl">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7 }}
          className="text-center"
        >
          <span className="inline-block rounded-full bg-white/80 px-4 py-1 text-xs font-semibold tracking-wider text-[#E8457E] uppercase ring-1 ring-[#FFD6E4]">
            Why You
          </span>
          <h2 className="font-romantic mt-3 text-3xl font-bold text-[#5A3A46] sm:text-4xl">
            Every Letter Of Your Name 💖
          </h2>
          <p className="mt-2 text-sm text-[#5A3A46]/75">
            Tap any letter card to flip it for a Marathi line ✨
          </p>
        </motion.div>

        {/* V-I-S-H-A-K-H-A Grid */}
        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ACROSTIC_ITEMS.map((item, idx) => {
            const isFlipped = flippedIndices.has(idx);
            return (
              <motion.div
                key={`${item.letter}-${idx}`}
                initial={{ opacity: 0, y: 28, rotateY: -12 }}
                whileInView={{ opacity: 1, y: 0, rotateY: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.55, delay: idx * 0.07 }}
                whileHover={{ y: -5 }}
                onClick={() => toggleCard(idx)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    toggleCard(idx);
                  }
                }}
                aria-label={`Letter ${item.letter} for ${item.word}`}
                className="perspective-1000 group min-h-[215px] cursor-pointer focus:outline-none"
              >
                <motion.div
                  animate={{ rotateY: isFlipped ? 180 : 0 }}
                  transition={{ type: 'spring', stiffness: 220, damping: 22 }}
                  className="preserve-3d relative h-full min-h-[215px] w-full"
                >
                  {/* Front */}
                  <div className="glass-card backface-hidden absolute inset-0 flex flex-col justify-between rounded-3xl p-5">
                    <div className="flex items-center justify-between">
                      <span className="font-romantic flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FF85B0] to-[#E8457E] text-2xl font-bold text-white shadow-[0_6px_16px_rgba(232,69,126,0.35)]">
                        {item.letter}
                      </span>
                      <span className="font-handwritten text-xl font-bold text-[#E8457E]">
                        {item.word}
                      </span>
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-[#5A3A46]">{item.line}</p>

                    <span className="mt-2 text-[11px] font-medium text-[#FF6F9F]">
                      Tap to flip 💌
                    </span>
                  </div>

                  {/* Back */}
                  <div
                    className="glass-card-strong backface-hidden absolute inset-0 flex flex-col items-center justify-center rounded-3xl bg-gradient-to-br from-[#FFF5F8] to-[#FFD6E4]/85 p-5 text-center"
                    style={{ transform: 'rotateY(180deg)' }}
                  >
                    <img
                      src={SITE_CONFIG.stickers.small}
                      alt=""
                      className="sticker-glow h-10 w-10 object-contain"
                    />
                    <p className="font-marathi mt-2 text-lg font-semibold text-[#E8457E]">
                      {item.marathi}
                    </p>
                    <span className="mt-2 text-xs text-[#5A3A46]/70">
                      ({item.letter} — {item.word})
                    </span>
                  </div>
                </motion.div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

