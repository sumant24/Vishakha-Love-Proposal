import { forwardRef, useState } from 'react';
import { motion } from 'framer-motion';

const YesButton = forwardRef(function YesButton(
  { label, noDodgeCount, onAccept },
  ref
) {
  const [magnetOffset, setMagnetOffset] = useState({ x: 0, y: 0 });
  const growthScale = 1 + Math.min(noDodgeCount * 0.075, 0.52);

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    setMagnetOffset({
      x: (e.clientX - cx) * 0.16,
      y: (e.clientY - cy) * 0.16,
    });
  };

  const resetMagnet = () => setMagnetOffset({ x: 0, y: 0 });

  return (
    <motion.button
      ref={ref}
      type="button"
      onClick={onAccept}
      onMouseMove={handleMouseMove}
      onMouseLeave={resetMagnet}
      animate={{
        scale: growthScale,
        x: magnetOffset.x,
        y: magnetOffset.y,
      }}
      whileHover={{ scale: growthScale * 1.06 }}
      whileTap={{ scale: growthScale * 0.92 }}
      transition={{ type: 'spring', stiffness: 320, damping: 18 }}
      className="pink-glow-btn animate-pulse-soft min-h-[52px] cursor-pointer rounded-full px-8 py-3.5 text-lg font-bold tracking-wide text-white focus:outline-none focus-visible:ring-4 focus-visible:ring-[#FFB3CC]"
    >
      {label}
    </motion.button>
  );
});

export default YesButton;

