import { motion } from 'framer-motion';
import { VolumeX } from 'lucide-react';
import { SITE_CONFIG } from '../data/content';
import { useAudio } from '../context/AudioContext';

export default function MusicToggle() {
  const { isReady, isMuted, toggleMute } = useAudio();

  if (!isReady) return null;

  return (
    <motion.button
      type="button"
      onClick={toggleMute}
      initial={{ opacity: 0, y: 20, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      whileHover={{ scale: 1.06 }}
      whileTap={{ scale: 0.94 }}
      aria-label={isMuted ? 'Unmute background music' : 'Mute background music'}
      className="glass-card fixed right-4 bottom-4 z-50 flex items-center gap-2.5 rounded-full px-3.5 py-2 text-sm font-medium text-[#5A3A46] shadow-lg transition-colors hover:border-[#FF6F9F] sm:right-6 sm:bottom-6"
    >
      {/* Spinning vinyl disc featuring her sticker */}
      <motion.span
        animate={isMuted ? { rotate: 0 } : { rotate: 360 }}
        transition={
          isMuted
            ? { duration: 0.3 }
            : { duration: 5.5, repeat: Infinity, ease: 'linear' }
        }
        className="relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-[#5A3A46] via-[#E8457E] to-[#FF85B0] p-0.5 shadow-inner ring-2 ring-[#FFD6E4]"
      >
        <img
          src={SITE_CONFIG.stickers.small}
          alt=""
          className={`h-full w-full rounded-full object-cover ${isMuted ? 'opacity-45 grayscale' : ''}`}
        />
        {isMuted && (
          <span className="absolute inset-0 flex items-center justify-center bg-black/35 text-white">
            <VolumeX className="h-3.5 w-3.5" />
          </span>
        )}
      </motion.span>

      <span className="hidden text-xs font-medium tracking-wide text-[#5A3A46] sm:inline">
        {isMuted ? 'Sound Off' : 'Romantic Tune 🎶'}
      </span>

      {/* Mini animated equaliser */}
      <span className="flex h-3.5 items-end gap-[2.5px]" aria-hidden="true">
        {[0, 1, 2].map((bar) => (
          <motion.span
            key={bar}
            className="w-[3px] rounded-full bg-[#E8457E]"
            animate={
              isMuted
                ? { height: 3 }
                : {
                    height: [4, 13, 6, 12, 4],
                  }
            }
            transition={
              isMuted
                ? { duration: 0.2 }
                : {
                    duration: 1.1,
                    repeat: Infinity,
                    delay: bar * 0.22,
                    ease: 'easeInOut',
                  }
            }
          />
        ))}
      </span>
    </motion.button>
  );
}
