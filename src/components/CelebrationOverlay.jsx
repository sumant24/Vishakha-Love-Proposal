import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  Calendar,
  Check,
  ChevronRight,
  Copy,
  Heart,
  Loader2,
  Mic,
  Pause,
  Play,
  RotateCcw,
  Send,
  Sparkles,
} from 'lucide-react';
import {
  CELEBRATION_CONTENT,
  DATE_PLANNER_CONTENT,
  SITE_CONFIG,
  UKHANA_LIST,
} from '../data/content';
import { useAudio } from '../context/AudioContext';
import { APP_STAGES, useStage } from '../context/StageContext';

function fireHeartConfetti() {
  try {
    const heartShape =
      typeof confetti.shapeFromPath === 'function'
        ? confetti.shapeFromPath({
            path: 'M167 72c19,-38 37,-56 75,-56 42,0 76,33 76,75 0,76 -76,151 -151,227 -76,-76 -151,-151 -151,-227 0,-42 33,-75 75,-75 38,0 57,18 76,56z',
          })
        : 'circle';

    const colors = ['#FF6F9F', '#FFB3CC', '#E8457E', '#FFD6E4', '#FFFFFF', '#FFD166'];

    confetti({
      particleCount: 70,
      spread: 90,
      origin: { y: 0.65 },
      shapes: [heartShape, 'circle'],
      colors,
      scalar: 1.25,
    });

    setTimeout(() => {
      confetti({
        particleCount: 45,
        angle: 60,
        spread: 65,
        origin: { x: 0.05, y: 0.78 },
        shapes: [heartShape, 'circle'],
        colors,
      });
      confetti({
        particleCount: 45,
        angle: 120,
        spread: 65,
        origin: { x: 0.95, y: 0.78 },
        shapes: [heartShape, 'circle'],
        colors,
      });
    }, 320);
  } catch {
    // ignore in unsupported canvas contexts
  }
}

function RisingLanterns() {
  const items = [
    { left: '8%', delay: 0, dur: 9.5, icon: '🎈', withSticker: true },
    { left: '24%', delay: 1.4, dur: 11, icon: '🏮', withSticker: false },
    { left: '48%', delay: 0.7, dur: 10.5, icon: '🎈', withSticker: true },
    { left: '72%', delay: 2.1, dur: 12, icon: '🏮', withSticker: true },
    { left: '89%', delay: 0.4, dur: 9.8, icon: '💖', withSticker: false },
  ];

  return (
    <div className="pointer-events-none fixed inset-0 z-10 overflow-hidden" aria-hidden="true">
      {items.map((item, idx) => (
        <motion.div
          key={idx}
          initial={{ y: '105dvh', opacity: 0 }}
          animate={{ y: '-15dvh', opacity: [0, 0.9, 0.9, 0] }}
          transition={{
            duration: item.dur,
            delay: item.delay,
            repeat: Infinity,
            ease: 'easeOut',
          }}
          style={{ left: item.left }}
          className="absolute flex flex-col items-center"
        >
          <span className="text-2xl sm:text-3xl">{item.icon}</span>
          {item.withSticker && (
            <img
              src={SITE_CONFIG.stickers.small}
              alt=""
              className="sticker-glow -mt-1 h-8 w-8 object-contain"
            />
          )}
        </motion.div>
      ))}
    </div>
  );
}

function MiniStickerConfetti() {
  const pieces = Array.from({ length: 14 }, (_, i) => ({
    id: i,
    left: `${5 + ((i * 7.1) % 90)}%`,
    delay: (i % 5) * 0.25,
    dur: 3.4 + (i % 4) * 0.6,
    rotate: i % 2 === 0 ? 360 : -360,
  }));

  return (
    <div className="pointer-events-none fixed inset-0 z-30 overflow-hidden" aria-hidden="true">
      {pieces.map((p) => (
        <motion.img
          key={p.id}
          src={SITE_CONFIG.stickers.small}
          alt=""
          initial={{ y: '-10dvh', opacity: 0, rotate: 0, scale: 0.7 }}
          animate={{
            y: '108dvh',
            opacity: [0, 0.95, 0.95, 0],
            rotate: p.rotate,
            scale: [0.7, 1, 0.85],
          }}
          transition={{
            duration: p.dur,
            delay: p.delay,
            repeat: 2,
            ease: 'easeIn',
          }}
          style={{ left: p.left }}
          className="sticker-glow absolute h-9 w-9 object-contain sm:h-11 sm:w-11"
        />
      ))}
    </div>
  );
}

export default function CelebrationOverlay() {
  const {
    setMusicIntensity,
    playHeartbeat,
    playSparkle,
    playPop,
    beatDurationMs,
    hasVoiceNote,
  } = useAudio();
  const {
    appStage,
    setAppStage,
    personalization,
    acceptedAt,
    noDodgeCount,
    replayExperience,
  } = useStage();

  // Timeline phases: 'flash' -> 'zoom' -> 'stage'
  const [phase, setPhase] = useState('flash');
  const [visibleLines, setVisibleLines] = useState(0);
  const [showUkhana, setShowUkhana] = useState(false);
  const [ukhanaLine2Visible, setUkhanaLine2Visible] = useState(false);
  const [ukhanaIdx, setUkhanaIdx] = useState(0);

  // Voice note state
  const voiceAudioRef = useRef(null);
  const [isVoicePlaying, setIsVoicePlaying] = useState(false);

  // Date planner state
  const [selectedVibe, setSelectedVibe] = useState(DATE_PLANNER_CONTENT.vibes[0]);
  const [selectedTime, setSelectedTime] = useState(DATE_PLANNER_CONTENT.times[0]);
  const [copiedDate, setCopiedDate] = useState(false);
  const [shareStatus, setShareStatus] = useState(() => {
    try {
      return typeof window !== 'undefined' &&
        sessionStorage.getItem('love_proposal_moment_sent') === 'true'
        ? 'sent'
        : 'idle';
    } catch {
      return 'idle';
    }
  }); // 'idle' | 'sending' | 'sent' | 'error'

  const beatSec = (beatDurationMs || 750) / 1000;

  useEffect(() => {
    const beat = Math.max(650, Math.min(900, beatDurationMs || 750));
    const timers = [];

    // 0.14s -> Cinematic zoom
    timers.push(setTimeout(() => setPhase('zoom'), 140));

    // Downbeat 1.2 -> Confetti burst
    timers.push(setTimeout(() => fireHeartConfetti(), Math.round(beat * 1.25)));

    // Downbeat 2 -> Spotlight stage
    timers.push(setTimeout(() => setPhase('stage'), Math.round(beat * 2)));

    // Downbeat 3 -> Heartbeat SFX aligned to BPM
    timers.push(setTimeout(() => playHeartbeat(), Math.round(beat * 2.8)));

    // Downbeat 3.5+ -> Proposal message lines appear on musical beats
    CELEBRATION_CONTENT.lines.forEach((_, idx) => {
      timers.push(
        setTimeout(() => {
          setVisibleLines(idx + 1);
        }, Math.round(beat * 3.4) + idx * beat)
      );
    });

    // Bar 2 downbeat -> Crossfade to emotional celebration track + sparkle burst
    const swellAt = Math.round(beat * (3.4 + CELEBRATION_CONTENT.lines.length));
    timers.push(
      setTimeout(() => {
        setMusicIntensity('celebrate');
        playSparkle();
        fireHeartConfetti();
      }, swellAt)
    );

    // Marathi ukhana beat 1
    timers.push(
      setTimeout(() => {
        setShowUkhana(true);
      }, swellAt + beat)
    );

    // Marathi ukhana beat 2 + sparkle + FINAL stage
    timers.push(
      setTimeout(() => {
        setUkhanaLine2Visible(true);
        playSparkle();
        setAppStage(APP_STAGES.FINAL);
      }, swellAt + Math.round(beat * 2.4))
    );

    return () => timers.forEach(clearTimeout);
  }, [beatDurationMs, playHeartbeat, playSparkle, setAppStage, setMusicIntensity]);

  // Duck background music cleanly while voice note plays
  const toggleVoiceNote = () => {
    const audio = voiceAudioRef.current;
    if (!audio) return;
    if (isVoicePlaying) {
      audio.pause();
      setIsVoicePlaying(false);
      setMusicIntensity('celebrate');
    } else {
      setMusicIntensity('duck');
      audio.play().catch(() => {});
      setIsVoicePlaying(true);
    }
  };

  const handleReplay = () => {
    if (voiceAudioRef.current) {
      voiceAudioRef.current.pause();
      voiceAudioRef.current.currentTime = 0;
    }
    setIsVoicePlaying(false);
    setMusicIntensity('story');
    replayExperience();
  };

  const currentUkhana = UKHANA_LIST[ukhanaIdx];
  const dateStamp = (acceptedAt ? new Date(acceptedAt) : new Date()).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const handleNextUkhana = () => {
    playSparkle();
    setUkhanaIdx((prev) => (prev + 1) % UKHANA_LIST.length);
  };

  const handleCopyDate = async () => {
    playPop();
    const text = `I said YES 💖! Let's go for: ${selectedVibe.label} (${selectedTime}) 🌸`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedDate(true);
      setTimeout(() => setCopiedDate(false), 2200);
    } catch {
      setCopiedDate(true);
      setTimeout(() => setCopiedDate(false), 2200);
    }
  };

  const handleShare = async () => {
    // Enforce one alert per session on the client as well
    if (shareStatus === 'sending' || shareStatus === 'sent') return;
    playPop();
    setShareStatus('sending');

    const endpoint = SITE_CONFIG.shareMomentEndpoint || '/api/share-moment';

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          eventType: 'share',
          name: personalization.name,
          acceptedAt: acceptedAt || new Date().toISOString(),
          vibe: selectedVibe.label,
          time: selectedTime,
          noDodgeCount,
          ukhanaLine1: currentUkhana.line1,
          ukhanaLine2: currentUkhana.line2,
        }),
      });

      if (res.ok) {
        playSparkle();
        try {
          sessionStorage.setItem('love_proposal_moment_sent', 'true');
        } catch {
          // ignore
        }
        setShareStatus('sent');
        return;
      }
    } catch {
      // handled below
    }

    setShareStatus('error');
    setTimeout(() => setShareStatus('idle'), 3500);
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto px-4 py-10 sm:px-6"
      style={{
        background:
          phase === 'stage'
            ? 'radial-gradient(circle at 50% 25%, #FFFFFF 0%, #FFE4EF 40%, #FFC2D7 75%, #FF9BBE 100%)'
            : 'linear-gradient(135deg, #FFF5F8 0%, #FFD6E4 100%)',
      }}
    >
      {/* Phase 1: Soft White-Pink Flash */}
      <AnimatePresence>
        {phase === 'flash' && (
          <motion.div
            initial={{ opacity: 0.95 }}
            animate={{ opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45 }}
            className="pointer-events-none fixed inset-0 z-[80] bg-white"
          />
        )}
      </AnimatePresence>

      {/* Phase 2: Cinematic Zoom Heart + Sticker Pop */}
      <AnimatePresence>
        {phase === 'zoom' && (
          <motion.div
            initial={{ scale: 0.4, opacity: 1 }}
            animate={{ scale: 14, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none fixed inset-0 z-[75] flex flex-col items-center justify-center"
          >
            <img
              src={SITE_CONFIG.stickers.full}
              alt=""
              className="sticker-glow h-32 w-32 object-contain"
            />
            <span className="-mt-6 text-6xl drop-shadow-[0_0_30px_rgba(232,69,126,0.65)]">💖</span>
          </motion.div>
        )}
      </AnimatePresence>

      {phase === 'stage' && (
        <>
          <RisingLanterns />
          <MiniStickerConfetti />
        </>
      )}

      {/* Phase 3: Romantic Spotlight Content */}
      {phase === 'stage' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="relative z-20 mx-auto flex max-w-2xl flex-col items-center space-y-8 pb-20 text-center"
        >
          {/* Pulsing Spotlight Heart + Sticker synced to track BPM */}
          <motion.div
            animate={{ scale: [1, 1.12, 1, 1.16, 1] }}
            transition={{ duration: beatSec * 2, repeat: Infinity, ease: 'easeInOut' }}
            className="relative flex h-28 w-28 items-center justify-center rounded-full bg-white/85 shadow-[0_0_55px_rgba(232,69,126,0.45)] ring-4 ring-[#FFD6E4]"
          >
            <img
              src={SITE_CONFIG.stickers.full}
              alt={personalization.name}
              className="sticker-glow h-24 w-24 object-contain"
            />
            <Heart className="absolute -right-2 -bottom-1 h-8 w-8 fill-[#E8457E] text-[#E8457E] drop-shadow" />
          </motion.div>

          {/* Headline & Proposal Message */}
          <div className="glass-card-strong w-full rounded-[2rem] px-6 py-8 sm:px-10 sm:py-10">
            <span className="mb-3 inline-block rounded-full bg-[#FFF5F8] px-4 py-1 text-xs font-semibold text-[#E8457E] ring-1 ring-[#FFB3CC]">
              {CELEBRATION_CONTENT.petAck}
            </span>
            <h1 className="font-handwritten text-5xl font-bold text-[#E8457E] sm:text-6xl">
              {CELEBRATION_CONTENT.headline}
            </h1>
            <p className="font-marathi mt-2 text-lg font-semibold text-[#5A3A46]">
              {CELEBRATION_CONTENT.marathiSub}
            </p>

            <div className="mt-6 space-y-3 text-base leading-relaxed text-[#5A3A46] sm:text-lg">
              {CELEBRATION_CONTENT.lines.slice(0, visibleLines).map((line, i) => (
                <motion.p
                  key={i}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6 }}
                  className={i === CELEBRATION_CONTENT.lines.length - 1 ? 'font-semibold text-[#E8457E]' : ''}
                >
                  {line}
                </motion.p>
              ))}
            </div>
          </div>

          {/* Marathi Ukhana Scroll Card with Vishakha Sticker for screenshot keepsake */}
          <AnimatePresence>
            {showUkhana && (
              <motion.div
                initial={{ opacity: 0, y: 24, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.7 }}
                className="glass-card-strong relative w-full overflow-hidden rounded-[2rem] bg-gradient-to-br from-white/95 via-[#FFF5F8]/95 to-[#FFD6E4]/80 px-6 py-8 sm:px-10"
              >
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF5F8] px-4 py-1 text-xs font-semibold tracking-wider text-[#E8457E] uppercase ring-1 ring-[#FFB3CC]">
                  <Sparkles className="h-3.5 w-3.5" /> खास {personalization.marathiName}साठी उखाणा
                </span>

                <div className="mt-5 flex flex-col items-center justify-center gap-5 sm:flex-row">
                  <motion.img
                    src={SITE_CONFIG.stickers.full}
                    alt={personalization.name}
                    animate={{ y: [0, -5, 0], rotate: [-2, 3, -2] }}
                    transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
                    className="sticker-glow h-28 w-28 shrink-0 object-contain sm:h-32 sm:w-32"
                  />

                  <div className="font-marathi space-y-2 text-center text-xl font-bold text-[#E8457E] sm:text-left sm:text-2xl">
                    <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}>
                      {currentUkhana.line1}
                    </motion.p>

                    {ukhanaLine2Visible && (
                      <motion.p
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7 }}
                      >
                        {currentUkhana.line2} 💖
                      </motion.p>
                    )}
                  </div>
                </div>

                {ukhanaLine2Visible && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.35 }}
                    className="mt-4"
                  >
                    <p className="mx-auto max-w-md text-xs italic text-[#5A3A46]/75">
                      “{currentUkhana.meaning}”
                    </p>

                    <div className="mt-5 flex flex-wrap items-center justify-center gap-3 text-xs text-[#5A3A46]/70">
                      <span className="rounded-full bg-white/80 px-3 py-1 ring-1 ring-[#FFD6E4]">
                        📅 {dateStamp}
                      </span>
                      <button
                        type="button"
                        onClick={handleNextUkhana}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-white px-3.5 py-1 font-semibold text-[#E8457E] ring-1 ring-[#FFB3CC] transition-colors hover:bg-[#FFF5F8]"
                      >
                        Read another ukhana ({ukhanaIdx + 1}/{UKHANA_LIST.length})
                        <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </motion.div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Final Interactive Date Planner + Replay/Share */}
          {appStage === APP_STAGES.FINAL && (
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75 }}
              className="w-full space-y-6"
            >
              {/* Date Planning Card */}
              <div className="glass-card w-full rounded-[2rem] px-6 py-7 text-left sm:px-9">
                <div className="flex items-center gap-2 text-[#E8457E]">
                  <Calendar className="h-5 w-5" />
                  <h3 className="font-romantic text-2xl font-bold text-[#5A3A46]">
                    {DATE_PLANNER_CONTENT.heading}
                  </h3>
                </div>
                <p className="mt-1 text-sm text-[#5A3A46]/75">
                  {DATE_PLANNER_CONTENT.subtext}
                </p>

                <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {DATE_PLANNER_CONTENT.vibes.map((vibe) => {
                    const active = selectedVibe.id === vibe.id;
                    return (
                      <button
                        key={vibe.id}
                        type="button"
                        onClick={() => {
                          playPop();
                          setSelectedVibe(vibe);
                        }}
                        className={`cursor-pointer rounded-2xl border p-3.5 text-left transition-all ${
                          active
                            ? 'border-[#E8457E] bg-[#FFF5F8] shadow-sm ring-2 ring-[#FFB3CC]/60'
                            : 'border-[#FFD6E4] bg-white/75 hover:bg-white'
                        }`}
                      >
                        <p className="text-sm font-semibold text-[#5A3A46]">{vibe.label}</p>
                        <p className="mt-0.5 text-xs text-[#5A3A46]/70">{vibe.detail}</p>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {DATE_PLANNER_CONTENT.times.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => {
                        playPop();
                        setSelectedTime(t);
                      }}
                      className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                        selectedTime === t
                          ? 'bg-[#E8457E] text-white'
                          : 'bg-white/85 text-[#5A3A46] ring-1 ring-[#FFD6E4]'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white/85 p-4 ring-1 ring-[#FFD6E4]">
                  <div>
                    <p className="text-xs font-semibold tracking-wide text-[#E8457E] uppercase">
                      Date Ticket Confirmed 🎟️
                    </p>
                    <p className="mt-0.5 text-sm font-medium text-[#5A3A46]">
                      {selectedVibe.label} • {selectedTime}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyDate}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#FF6F9F] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#E8457E]"
                  >
                    {copiedDate ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedDate ? 'Copied!' : 'Copy Reply'}
                  </button>
                </div>
              </div>

              {/* Optional Personal Voice Note Player (ducks background music automatically) */}
              {hasVoiceNote && (
                <div className="glass-card flex w-full items-center justify-between gap-4 rounded-3xl px-6 py-4 text-left">
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#FFF5F8] text-[#E8457E] ring-1 ring-[#FFB3CC]">
                      <Mic className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-[#5A3A46]">
                        A Voice Note For You 💌
                      </p>
                      <p className="text-xs text-[#5A3A46]/70">
                        Music softens automatically while you listen
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={toggleVoiceNote}
                    className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full bg-[#E8457E] px-4 py-2 text-xs font-semibold text-white shadow-sm transition-transform hover:scale-105"
                  >
                    {isVoicePlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                    {isVoicePlaying ? 'Pause' : 'Play'}
                  </button>
                  <audio
                    ref={voiceAudioRef}
                    src={SITE_CONFIG.audio.voiceNote}
                    onEnded={() => {
                      setIsVoicePlaying(false);
                      setMusicIntensity('celebrate');
                    }}
                  />
                </div>
              )}

              {/* Closing Pet Name Line + Screenshot Hint + Replay / Share */}
              <p className="font-handwritten text-3xl font-bold text-[#E8457E]">
                {CELEBRATION_CONTENT.closingLine}
              </p>

              <p className="text-xs font-medium text-[#5A3A46]/80">
                📸 Tip: Take a screenshot of this screen as our Day-One keepsake!
              </p>

              <div className="flex flex-wrap items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={handleReplay}
                  className="inline-flex min-h-[48px] cursor-pointer items-center gap-2 rounded-full bg-white/90 px-6 py-3 text-sm font-semibold text-[#E8457E] shadow-md ring-1 ring-[#FFB3CC] transition-transform hover:scale-105"
                >
                  <RotateCcw className="h-4 w-4" />
                  Replay Story 💞
                </button>

                <button
                  type="button"
                  onClick={handleShare}
                  disabled={shareStatus === 'sending' || shareStatus === 'sent'}
                  className="inline-flex min-h-[48px] cursor-pointer items-center gap-2 rounded-full bg-[#E8457E] px-6 py-3 text-sm font-semibold text-white shadow-md transition-transform hover:scale-105 disabled:cursor-default disabled:opacity-80"
                >
                  {shareStatus === 'sending' ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : shareStatus === 'sent' ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                  {shareStatus === 'sending'
                    ? 'Sending... 💌'
                    : shareStatus === 'sent'
                    ? 'Sent to Sumant! 💖'
                    : shareStatus === 'error'
                    ? 'Needs Email Backend'
                    : 'Share Moment 💌'}
                </button>
              </div>
            </motion.div>
          )}
        </motion.div>
      )}
    </div>
  );
}

