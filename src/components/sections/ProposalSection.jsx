import { motion } from 'framer-motion';
import { Lock } from 'lucide-react';
import { useStage } from '../../context/StageContext';
import { useAudio } from '../../context/AudioContext';
import ProposalCard from '../ProposalCard';

export default function ProposalSection({ onAccept }) {
  const { miniGameUnlocked, setMiniGameUnlocked } = useStage();
  const { setMusicIntensity } = useAudio();

  return (
    <section
      id="proposal-section"
      className="relative z-10 flex min-h-[100dvh] flex-col items-center justify-center px-5 py-20"
    >
      <motion.div
        onViewportEnter={() => setMusicIntensity('proposal')}
        onViewportLeave={() => setMusicIntensity('story')}
        viewport={{ amount: 0.4 }}
        className="w-full max-w-xl"
      >
        {miniGameUnlocked ? (
          <ProposalCard onAccept={onAccept} />
        ) : (
          <div className="glass-card mx-auto max-w-md rounded-3xl px-7 py-12 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#FFF5F8] text-[#E8457E] ring-1 ring-[#FFB3CC]">
              <Lock className="h-6 w-6" />
            </div>
            <h3 className="font-romantic text-2xl font-bold text-[#5A3A46]">
              Almost There 💕
            </h3>
            <p className="mt-2 text-sm text-[#5A3A46]/75">
              Catch the 10 floating hearts just above to unlock your surprise!
            </p>
            <button
              type="button"
              onClick={() => setMiniGameUnlocked(true)}
              className="mt-5 cursor-pointer rounded-full bg-[#FFF5F8] px-5 py-2 text-xs font-semibold text-[#E8457E] ring-1 ring-[#FFB3CC] transition-colors hover:bg-[#FFD6E4]"
            >
              Or unlock it right now ✨
            </button>
          </div>
        )}
      </motion.div>
    </section>
  );
}

