import { useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PROPOSAL_CONTENT, SITE_CONFIG } from '../data/content';
import { useStage } from '../context/StageContext';
import YesButton from './YesButton';
import RunawayNoButton from './RunawayNoButton';
import ModakIcon from './ModakIcon';

function ReactiveProposalSticker({ noDodgeCount, name }) {
  const reactions = PROPOSAL_CONTENT.stickerReactions;
  const bubbleText =
    noDodgeCount > 0
      ? reactions[Math.min(noDodgeCount - 1, reactions.length - 1)]
      : null;

  return (
    <div className="relative mx-auto mb-3 flex h-32 w-52 items-center justify-center">
      <motion.div
        animate={{ y: [0, -5, 0], rotate: [-5, 5, -5] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        className="mr-1"
      >
        <ModakIcon className="h-14 w-14 sm:h-16 sm:w-16" steaming />
      </motion.div>

      <motion.img
        key={noDodgeCount}
        src={SITE_CONFIG.stickers.full}
        alt={name}
        initial={
          noDodgeCount > 0
            ? { rotate: noDodgeCount % 2 === 0 ? -14 : 14, scale: 1.08 }
            : { y: 0 }
        }
        animate={{
          y: [0, -7, 0],
          rotate: noDodgeCount > 0 ? [0, -6, 5, 0] : [-2, 2, -2],
          scale: 1,
        }}
        transition={{
          y: { duration: 3.1, repeat: Infinity, ease: 'easeInOut' },
          rotate: { duration: noDodgeCount > 0 ? 0.45 : 3.6, repeat: noDodgeCount > 0 ? 0 : Infinity },
        }}
        className="sticker-glow h-28 w-28 object-contain select-none sm:h-32 sm:w-32"
      />

      <AnimatePresence mode="wait">
        {bubbleText && (
          <motion.div
            key={bubbleText}
            initial={{ opacity: 0, scale: 0.7, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ type: 'spring', stiffness: 320, damping: 20 }}
            className="absolute -right-2 -top-1 rounded-2xl rounded-bl-xs bg-white px-3 py-1.5 text-xs font-bold whitespace-nowrap text-[#E8457E] shadow-md ring-1 ring-[#FFB3CC] sm:-right-6"
          >
            {bubbleText}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function ProposalCard({ onAccept }) {
  const yesBtnRef = useRef(null);
  const { personalization, noDodgeCount, incrementDodge } = useStage();

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9, y: 30 }}
      whileInView={{ opacity: 1, scale: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.75, ease: 'easeOut' }}
      className="glass-card-strong relative mx-auto w-full max-w-lg rounded-[2.2rem] px-6 py-10 text-center sm:px-12 sm:py-12"
    >
      <ReactiveProposalSticker noDodgeCount={noDodgeCount} name={personalization.name} />

      <span className="inline-block rounded-full bg-[#FFF5F8] px-4 py-1 text-xs font-semibold tracking-wider text-[#E8457E] uppercase ring-1 ring-[#FFB3CC]">
        {PROPOSAL_CONTENT.badge}
      </span>

      <p className="font-handwritten mt-4 text-3xl font-bold text-[#FF6F9F]">
        {personalization.name}...
      </p>

      <h2 className="font-romantic mt-1 text-4xl font-bold leading-tight text-[#5A3A46] sm:text-5xl">
        {PROPOSAL_CONTENT.question}
      </h2>

      <p className="mx-auto mt-3 max-w-sm text-sm text-[#5A3A46]/75">
        {PROPOSAL_CONTENT.subline}
      </p>

      {/* YES + Runaway NO Buttons */}
      <div className="mt-9 flex flex-wrap items-center justify-center gap-5">
        <YesButton
          ref={yesBtnRef}
          label={PROPOSAL_CONTENT.yesLabel}
          noDodgeCount={noDodgeCount}
          onAccept={onAccept}
        />

        <RunawayNoButton
          yesBtnRef={yesBtnRef}
          noDodgeCount={noDodgeCount}
          onDodge={incrementDodge}
        />
      </div>

      {noDodgeCount > 0 && (
        <motion.p
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 text-xs font-medium text-[#E8457E]"
        >
          {noDodgeCount === 1
            ? 'Whoa, that NO button is shy! 😜'
            : `NO escaped ${noDodgeCount} times — I think YES is winning 💖`}
        </motion.p>
      )}
    </motion.div>
  );
}

