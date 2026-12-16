import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { PROPOSAL_CONTENT } from '../data/content';
import { useRunaway } from '../hooks/useRunaway';
import { useAudio } from '../context/AudioContext';

export default function RunawayNoButton({ yesBtnRef, noDodgeCount, onDodge }) {
  const { playWhoosh } = useAudio();

  const {
    buttonRef,
    hasEscaped,
    position,
    keyboardToast,
    handleTouchOrPointerDown,
    handleKeyboardAttempt,
  } = useRunaway({
    yesBtnRef,
    onDodge: () => {
      playWhoosh();
      onDodge();
    },
  });

  const captions = PROPOSAL_CONTENT.noCaptions;
  const label = captions[Math.min(noDodgeCount, captions.length - 1)];
  const shrinkScale = Math.max(0.74, 1 - noDodgeCount * 0.035);

  const buttonNode = (
    <motion.button
      ref={buttonRef}
      type="button"
      onPointerDown={handleTouchOrPointerDown}
      onTouchStart={handleTouchOrPointerDown}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        handleTouchOrPointerDown(e);
      }}
      onFocus={handleKeyboardAttempt}
      onKeyDown={handleKeyboardAttempt}
      animate={
        hasEscaped
          ? {
              x: position.x,
              y: position.y,
              scale: shrinkScale,
            }
          : {
              scale: shrinkScale,
            }
      }
      transition={{
        type: 'spring',
        stiffness: 420,
        damping: 22,
        mass: 0.7,
      }}
      style={
        hasEscaped
          ? {
              position: 'fixed',
              left: 0,
              top: 0,
              zIndex: 60,
              touchAction: 'none',
            }
          : { touchAction: 'none' }
      }
      aria-label="No button (playfully impossible to click)"
      className="min-h-[48px] cursor-pointer rounded-full border-2 border-[#FFB3CC] bg-white/95 px-6 py-3 text-sm font-semibold whitespace-nowrap text-[#5A3A46] shadow-[0_8px_20px_rgba(255,111,159,0.2)] backdrop-blur-sm select-none hover:border-[#FF6F9F] focus:outline-none"
    >
      {label}
    </motion.button>
  );

  return (
    <>
      {/* Placeholder spacer when button portals away so YES doesn't jump awkwardly */}
      {hasEscaped ? (
        <span className="inline-block min-h-[48px] min-w-[96px] opacity-0" aria-hidden="true" />
      ) : (
        buttonNode
      )}

      {hasEscaped && typeof document !== 'undefined' && createPortal(buttonNode, document.body)}

      <AnimatePresence>
        {keyboardToast &&
          typeof document !== 'undefined' &&
          createPortal(
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
              className="fixed bottom-20 left-1/2 z-[70] -translate-x-1/2 rounded-full bg-[#E8457E] px-5 py-2 text-sm font-semibold text-white shadow-lg"
            >
              Nope 😘 Nice try!
            </motion.div>,
            document.body
          )}
      </AnimatePresence>
    </>
  );
}

