import { useCallback, useEffect, useRef, useState } from 'react';
import { Howl } from 'howler';
import { SITE_CONFIG } from '../data/content';

const MUTE_STORAGE_KEY = 'love_proposal_muted';

// Deliberate volume levels per experience moment
const VOLUMES = {
  howl: {
    story: 0.25,
    proposal: 0.13,
    duck: 0.08,
    celebrate: 0.68,
  },
  synth: {
    story: 0.38,
    proposal: 0.2,
    duck: 0.12,
    celebrate: 0.78,
  },
};

/**
 * Soulful Bollywood Romantic Ballad Arrangement in E Minor / G Major (72 BPM story, 84 BPM celebration)
 * Built-in automatic fallback whenever recorded MP3s are absent or fail to decode.
 */
const BOLLYWOOD_BARS = [
  {
    bass: 82.41,
    arp: [164.81, 246.94, 329.63, 392.0, 246.94, 392.0, 329.63, 246.94],
    pad: [164.81, 246.94, 392.0],
    flute: [
      { step: 0, freq: 659.25, dur: 1.35 },
      { step: 3, freq: 739.99, dur: 0.7 },
      { step: 4, freq: 783.99, dur: 1.5 },
    ],
  },
  {
    bass: 73.42,
    arp: [146.83, 220.0, 293.66, 369.99, 220.0, 369.99, 293.66, 220.0],
    pad: [146.83, 220.0, 369.99],
    flute: [
      { step: 0, freq: 739.99, dur: 1.2 },
      { step: 3, freq: 659.25, dur: 0.7 },
      { step: 4, freq: 587.33, dur: 1.6 },
    ],
  },
  {
    bass: 65.41,
    arp: [130.81, 196.0, 261.63, 329.63, 246.94, 329.63, 261.63, 196.0],
    pad: [130.81, 246.94, 329.63],
    flute: [
      { step: 0, freq: 523.25, dur: 1.2 },
      { step: 2, freq: 587.33, dur: 0.75 },
      { step: 4, freq: 659.25, dur: 1.6 },
    ],
  },
  {
    bass: 61.74,
    arp: [123.47, 185.0, 246.94, 293.66, 220.0, 293.66, 246.94, 185.0],
    pad: [123.47, 220.0, 293.66],
    flute: [
      { step: 0, freq: 587.33, dur: 1.1 },
      { step: 3, freq: 493.88, dur: 0.8 },
      { step: 5, freq: 587.33, dur: 1.2 },
    ],
  },
  {
    bass: 55.0,
    arp: [110.0, 164.81, 220.0, 261.63, 196.0, 261.63, 220.0, 164.81],
    pad: [110.0, 196.0, 261.63],
    flute: [
      { step: 0, freq: 659.25, dur: 1.1 },
      { step: 2, freq: 783.99, dur: 0.9 },
      { step: 4, freq: 880.0, dur: 1.5 },
    ],
  },
  {
    bass: 73.42,
    arp: [146.83, 220.0, 293.66, 392.0, 220.0, 369.99, 293.66, 220.0],
    pad: [146.83, 220.0, 369.99],
    flute: [
      { step: 0, freq: 783.99, dur: 1.25 },
      { step: 3, freq: 739.99, dur: 0.8 },
      { step: 5, freq: 659.25, dur: 1.2 },
    ],
  },
  {
    bass: 98.0,
    arp: [196.0, 293.66, 392.0, 493.88, 369.99, 493.88, 392.0, 293.66],
    pad: [196.0, 293.66, 493.88],
    flute: [
      { step: 0, freq: 587.33, dur: 1.3 },
      { step: 3, freq: 659.25, dur: 0.7 },
      { step: 4, freq: 739.99, dur: 1.5 },
    ],
  },
  {
    bass: 61.74,
    arp: [123.47, 185.0, 246.94, 311.13, 220.0, 311.13, 246.94, 185.0],
    pad: [123.47, 220.0, 311.13],
    flute: [
      { step: 0, freq: 622.25, dur: 1.4 },
      { step: 4, freq: 659.25, dur: 1.7 },
    ],
  },
];

async function checkAudioAssetExists(url) {
  if (!url) return false;
  try {
    const res = await fetch(url, { method: 'HEAD' });
    if (!res.ok) return false;
    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    // Reject HTML fallbacks (e.g. Vite SPA fallback returning index.html)
    if (contentType.includes('text/html')) return false;
    return contentType.startsWith('audio/') || contentType.includes('octet-stream') || contentType === '';
  } catch {
    return false;
  }
}

export function useAudioEngine() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(() => {
    try {
      return typeof window !== 'undefined' && localStorage.getItem(MUTE_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [isReady, setIsReady] = useState(false);
  const [activeTrackType, setActiveTrackType] = useState('synth'); // 'recorded' | 'synth'
  const [hasVoiceNote, setHasVoiceNote] = useState(false);
  const [bpm, setBpm] = useState(SITE_CONFIG.audio.storyBpm || 72);

  const ctxRef = useRef(null);
  const masterGainRef = useRef(null);
  const musicGainRef = useRef(null);
  const filterRef = useRef(null);
  const reverbSendRef = useRef(null);
  const loopTimerRef = useRef(null);

  const storyHowlRef = useRef(null);
  const celebrationHowlRef = useRef(null);
  const activeHowlRef = useRef(null); // 'story' | 'celebration' | null
  const currentModeRef = useRef('story');
  const celebrationSynthRef = useRef(false);

  const mutedRef = useRef(isMuted);
  const readyRef = useRef(false);
  const stepIndexRef = useRef(0);
  const lastFluteFreqRef = useRef(659.25);

  const forceSynth =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('audio') === 'synth';

  // Detect optional voice note file availability
  useEffect(() => {
    let active = true;
    checkAudioAssetExists(SITE_CONFIG.audio.voiceNote).then((exists) => {
      if (active) setHasVoiceNote(exists);
    });
    return () => {
      active = false;
    };
  }, []);

  const ensureAudioContext = useCallback(async () => {
    if (typeof window === 'undefined') return null;
    if (!ctxRef.current) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      const ctx = new AudioCtx();

      const masterGain = ctx.createGain();
      masterGain.gain.value = mutedRef.current ? 0 : 1;
      masterGain.connect(ctx.destination);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 1850;

      const musicGain = ctx.createGain();
      musicGain.gain.value = 0.0001;

      const delay = ctx.createDelay(1.0);
      delay.delayTime.value = 0.36;
      const feedback = ctx.createGain();
      feedback.gain.value = 0.3;
      const wetGain = ctx.createGain();
      wetGain.gain.value = 0.32;

      delay.connect(feedback);
      feedback.connect(delay);
      delay.connect(wetGain);
      wetGain.connect(musicGain);

      filter.connect(musicGain);
      musicGain.connect(masterGain);

      ctxRef.current = ctx;
      masterGainRef.current = masterGain;
      musicGainRef.current = musicGain;
      filterRef.current = filter;
      reverbSendRef.current = delay;
    }

    if (ctxRef.current.state === 'suspended') {
      try {
        await ctxRef.current.resume();
      } catch {
        // ignore
      }
    }
    return ctxRef.current;
  }, []);

  const playGuitarNote = useCallback((freq, duration = 1.4, velocity = 0.09) => {
    const ctx = ctxRef.current;
    const filter = filterRef.current;
    const reverb = reverbSendRef.current;
    if (!ctx || !filter || ctx.state !== 'running') return;

    const now = ctx.currentTime;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const noteFilter = ctx.createBiquadFilter();
    const noteGain = ctx.createGain();

    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, now);

    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, now);

    const overtone = ctx.createGain();
    overtone.gain.value = 0.14;

    noteFilter.type = 'lowpass';
    noteFilter.frequency.setValueAtTime(1550, now);
    noteFilter.frequency.exponentialRampToValueAtTime(420, now + duration * 0.8);

    noteGain.gain.setValueAtTime(0.0001, now);
    noteGain.gain.linearRampToValueAtTime(velocity, now + 0.02);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc1.connect(noteFilter);
    osc2.connect(overtone);
    overtone.connect(noteFilter);
    noteFilter.connect(noteGain);

    noteGain.connect(filter);
    if (reverb) noteGain.connect(reverb);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + duration + 0.05);
    osc2.stop(now + duration + 0.05);
  }, []);

  const playBansuriNote = useCallback((freq, duration = 1.3, velocity = 0.08) => {
    const ctx = ctxRef.current;
    const filter = filterRef.current;
    const reverb = reverbSendRef.current;
    if (!ctx || !filter || ctx.state !== 'running') return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const breathOsc = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const breathGain = ctx.createGain();
    const noteGain = ctx.createGain();

    osc.type = 'sine';
    const startFreq = lastFluteFreqRef.current || freq;
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(freq, now + 0.09);
    lastFluteFreqRef.current = freq;

    breathOsc.type = 'triangle';
    breathOsc.frequency.setValueAtTime(freq * 2, now);
    breathGain.gain.value = 0.07;

    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(5.2, now);
    lfoGain.gain.setValueAtTime(0, now);
    lfoGain.gain.linearRampToValueAtTime(freq * 0.011, now + 0.28);
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    noteGain.gain.setValueAtTime(0.0001, now);
    noteGain.gain.linearRampToValueAtTime(velocity, now + 0.16);
    noteGain.gain.setValueAtTime(velocity * 0.88, now + duration * 0.7);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(noteGain);
    breathOsc.connect(breathGain);
    breathGain.connect(noteGain);

    noteGain.connect(filter);
    if (reverb) noteGain.connect(reverb);

    osc.start(now);
    breathOsc.start(now);
    lfo.start(now);

    const stopAt = now + duration + 0.06;
    osc.stop(stopAt);
    breathOsc.stop(stopAt);
    lfo.stop(stopAt);
  }, []);

  const playStringPad = useCallback((freqs, duration = 3.2, velocity = 0.026) => {
    const ctx = ctxRef.current;
    const filter = filterRef.current;
    if (!ctx || !filter || ctx.state !== 'running') return;

    const now = ctx.currentTime;
    freqs.forEach((f) => {
      const osc = ctx.createOscillator();
      const padGain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now);

      padGain.gain.setValueAtTime(0.0001, now);
      padGain.gain.linearRampToValueAtTime(velocity, now + 0.65);
      padGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(padGain);
      padGain.connect(filter);
      osc.start(now);
      osc.stop(now + duration + 0.08);
    });
  }, []);

  const startSynthLoop = useCallback(
    (targetBpm = SITE_CONFIG.audio.storyBpm || 72) => {
      if (loopTimerRef.current) clearInterval(loopTimerRef.current);

      const stepMs = Math.round((60000 / targetBpm) / 2); // eighth-note pulse

      const playStep = () => {
        if (mutedRef.current || document.hidden) return;
        const step = stepIndexRef.current;
        const barIdx = Math.floor(step / 8) % BOLLYWOOD_BARS.length;
        const beatInBar = step % 8;
        const bar = BOLLYWOOD_BARS[barIdx];
        const isCelebrate = celebrationSynthRef.current;

        if (beatInBar === 0) {
          playGuitarNote(bar.bass, 3.1, isCelebrate ? 0.13 : 0.1);
          playStringPad(bar.pad, 3.3, isCelebrate ? 0.04 : 0.025);
        }

        playGuitarNote(bar.arp[beatInBar], 1.45, isCelebrate ? 0.085 : 0.065);

        const fluteHit = bar.flute.find((n) => n.step === beatInBar);
        if (fluteHit) {
          playBansuriNote(fluteHit.freq, fluteHit.dur, isCelebrate ? 0.1 : 0.075);
          // Add warm octave shimmer on celebration climax
          if (isCelebrate) {
            playGuitarNote(fluteHit.freq * 0.5, fluteHit.dur, 0.045);
          }
        }

        stepIndexRef.current += 1;
      };

      playStep();
      loopTimerRef.current = setInterval(playStep, stepMs);
    },
    [playBansuriNote, playGuitarNote, playStringPad]
  );

  const startSynthFallback = useCallback(
    async (mode = 'story') => {
      const ctx = await ensureAudioContext();
      if (!ctx || !musicGainRef.current) return;
      const now = ctx.currentTime;
      const targetVol = VOLUMES.synth[mode] ?? VOLUMES.synth.story;
      musicGainRef.current.gain.cancelScheduledValues(now);
      musicGainRef.current.gain.setValueAtTime(
        Math.max(0.0001, musicGainRef.current.gain.value),
        now
      );
      musicGainRef.current.gain.linearRampToValueAtTime(targetVol, now + 1.4);

      const targetBpm =
        mode === 'celebrate'
          ? SITE_CONFIG.audio.celebrationBpm || 84
          : SITE_CONFIG.audio.storyBpm || 72;
      setBpm(targetBpm);
      setActiveTrackType('synth');
      startSynthLoop(targetBpm);
      setIsPlaying(!mutedRef.current);
    },
    [ensureAudioContext, startSynthLoop]
  );

  const startMusic = useCallback(async () => {
    await ensureAudioContext();
    readyRef.current = true;
    setIsReady(true);
    currentModeRef.current = 'story';
    celebrationSynthRef.current = false;

    const shouldTryRecorded = SITE_CONFIG.audio.preferRecordedFiles && !forceSynth;

    if (shouldTryRecorded) {
      const storyExists = await checkAudioAssetExists(SITE_CONFIG.audio.storyTrack);
      if (storyExists) {
        if (!storyHowlRef.current) {
          storyHowlRef.current = new Howl({
            src: [SITE_CONFIG.audio.storyTrack],
            loop: true,
            volume: 0,
            html5: true,
            onloaderror: () => {
              activeHowlRef.current = null;
              startSynthFallback('story');
            },
            onplayerror: () => {
              activeHowlRef.current = null;
              startSynthFallback('story');
            },
          });
        }
        storyHowlRef.current.mute(mutedRef.current);
        if (!storyHowlRef.current.playing()) {
          storyHowlRef.current.play();
          storyHowlRef.current.fade(0, VOLUMES.howl.story, 1600);
        }
        activeHowlRef.current = 'story';
        setActiveTrackType('recorded');
        setBpm(SITE_CONFIG.audio.storyBpm || 72);
        setIsPlaying(!mutedRef.current);
        return;
      }
    }

    await startSynthFallback('story');
  }, [ensureAudioContext, forceSynth, startSynthFallback]);

  const toggleMute = useCallback(() => {
    const nextMuted = !mutedRef.current;
    mutedRef.current = nextMuted;
    setIsMuted(nextMuted);

    try {
      localStorage.setItem(MUTE_STORAGE_KEY, String(nextMuted));
    } catch {
      // ignore storage restrictions
    }

    if (storyHowlRef.current) storyHowlRef.current.mute(nextMuted);
    if (celebrationHowlRef.current) celebrationHowlRef.current.mute(nextMuted);

    if (ctxRef.current && masterGainRef.current) {
      const now = ctxRef.current.currentTime;
      masterGainRef.current.gain.cancelScheduledValues(now);
      masterGainRef.current.gain.linearRampToValueAtTime(nextMuted ? 0 : 1, now + 0.25);
    }

    setIsPlaying(readyRef.current && !nextMuted);
  }, []);

  const setMusicIntensity = useCallback(
    async (mode) => {
      // mode: 'story' | 'proposal' | 'duck' | 'celebrate'
      currentModeRef.current = mode;

      const shouldTryRecorded = SITE_CONFIG.audio.preferRecordedFiles && !forceSynth;

      // Crossfade into the second (emotional climax) track on celebration!
      if (mode === 'celebrate' && shouldTryRecorded) {
        const celebExists = await checkAudioAssetExists(SITE_CONFIG.audio.celebrationTrack);
        if (celebExists) {
          if (storyHowlRef.current && storyHowlRef.current.playing()) {
            storyHowlRef.current.fade(storyHowlRef.current.volume(), 0, 1200);
            setTimeout(() => {
              if (currentModeRef.current === 'celebrate') {
                storyHowlRef.current?.pause();
              }
            }, 1250);
          }

          if (!celebrationHowlRef.current) {
            celebrationHowlRef.current = new Howl({
              src: [SITE_CONFIG.audio.celebrationTrack],
              loop: true,
              volume: 0,
              html5: true,
              onloaderror: () => {
                celebrationSynthRef.current = true;
                startSynthFallback('celebrate');
              },
            });
          }

          celebrationHowlRef.current.mute(mutedRef.current);
          if (!celebrationHowlRef.current.playing()) {
            celebrationHowlRef.current.play();
          }
          celebrationHowlRef.current.fade(0, VOLUMES.howl.celebrate, 1600);
          activeHowlRef.current = 'celebration';
          setActiveTrackType('recorded');
          setBpm(SITE_CONFIG.audio.celebrationBpm || 84);
          return;
        }
      }

      // If replaying back to story from celebration, return to story track cleanly
      if (mode === 'story' && activeHowlRef.current === 'celebration') {
        celebrationHowlRef.current?.fade(celebrationHowlRef.current.volume(), 0, 900);
        setTimeout(() => {
          if (currentModeRef.current === 'story') {
            celebrationHowlRef.current?.pause();
          }
        }, 950);

        if (storyHowlRef.current) {
          storyHowlRef.current.mute(mutedRef.current);
          storyHowlRef.current.play();
          storyHowlRef.current.fade(0, VOLUMES.howl.story, 1200);
          activeHowlRef.current = 'story';
          setBpm(SITE_CONFIG.audio.storyBpm || 72);
          return;
        }
      }

      // Volume adjustments for active recorded track
      if (activeHowlRef.current === 'story' && storyHowlRef.current) {
        const target = VOLUMES.howl[mode] ?? VOLUMES.howl.story;
        storyHowlRef.current.fade(storyHowlRef.current.volume(), target, 700);
      } else if (activeHowlRef.current === 'celebration' && celebrationHowlRef.current) {
        const target = VOLUMES.howl[mode] ?? VOLUMES.howl.celebrate;
        celebrationHowlRef.current.fade(celebrationHowlRef.current.volume(), target, 700);
      }

      // Synth mode transitions & tempo shift
      const nextCelebrateSynth = mode === 'celebrate';
      if (celebrationSynthRef.current !== nextCelebrateSynth && !activeHowlRef.current) {
        celebrationSynthRef.current = nextCelebrateSynth;
        const nextBpm = nextCelebrateSynth
          ? SITE_CONFIG.audio.celebrationBpm || 84
          : SITE_CONFIG.audio.storyBpm || 72;
        setBpm(nextBpm);
        if (readyRef.current) {
          startSynthLoop(nextBpm);
        }
      }

      if (ctxRef.current && musicGainRef.current && filterRef.current) {
        const now = ctxRef.current.currentTime;
        const gainTarget = VOLUMES.synth[mode] ?? VOLUMES.synth.story;
        const freqTarget =
          mode === 'proposal' ? 920 : mode === 'duck' ? 1100 : mode === 'celebrate' ? 3200 : 1850;

        musicGainRef.current.gain.cancelScheduledValues(now);
        musicGainRef.current.gain.linearRampToValueAtTime(gainTarget, now + 0.7);
        filterRef.current.frequency.cancelScheduledValues(now);
        filterRef.current.frequency.linearRampToValueAtTime(freqTarget, now + 0.7);
      }
    },
    [forceSynth, startSynthFallback, startSynthLoop]
  );

  // Respect tab visibility & incoming phone calls / app switches
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!readyRef.current) return;

      const currentHowl =
        activeHowlRef.current === 'celebration'
          ? celebrationHowlRef.current
          : activeHowlRef.current === 'story'
          ? storyHowlRef.current
          : null;

      if (document.hidden) {
        if (currentHowl && currentHowl.playing()) {
          currentHowl.pause();
        }
        if (ctxRef.current && ctxRef.current.state === 'running') {
          ctxRef.current.suspend().catch(() => {});
        }
      } else if (!mutedRef.current) {
        if (currentHowl && !currentHowl.playing()) {
          currentHowl.play();
        }
        if (ctxRef.current && ctxRef.current.state === 'suspended') {
          ctxRef.current.resume().catch(() => {});
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  const playPop = useCallback(async () => {
    if (mutedRef.current) return;
    const ctx = await ensureAudioContext();
    if (!ctx || !masterGainRef.current) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(540, now);
    osc.frequency.exponentialRampToValueAtTime(1040, now + 0.09);
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    osc.connect(gain);
    gain.connect(masterGainRef.current);
    osc.start(now);
    osc.stop(now + 0.2);
  }, [ensureAudioContext]);

  const playWhoosh = useCallback(async () => {
    if (mutedRef.current) return;
    const ctx = await ensureAudioContext();
    if (!ctx || !masterGainRef.current) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(210, now + 0.14);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
    osc.connect(gain);
    gain.connect(masterGainRef.current);
    osc.start(now);
    osc.stop(now + 0.18);
  }, [ensureAudioContext]);

  const playHeartbeat = useCallback(async () => {
    if (mutedRef.current) return;
    const ctx = await ensureAudioContext();
    if (!ctx || !masterGainRef.current) return;

    const thump = (offset, peak) => {
      const t = ctx.currentTime + offset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(95, t);
      osc.frequency.exponentialRampToValueAtTime(44, t + 0.22);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(peak, t + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
      osc.connect(gain);
      gain.connect(masterGainRef.current);
      osc.start(t);
      osc.stop(t + 0.3);
    };

    thump(0, 0.34);
    thump(0.24, 0.24);
  }, [ensureAudioContext]);

  const playSparkle = useCallback(async () => {
    if (mutedRef.current) return;
    const ctx = await ensureAudioContext();
    if (!ctx || !masterGainRef.current) return;
    const notes = [659.25, 783.99, 987.77, 1318.51];
    notes.forEach((f, idx) => {
      const t = ctx.currentTime + idx * 0.09;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.08, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
      osc.connect(gain);
      gain.connect(masterGainRef.current);
      osc.start(t);
      osc.stop(t + 0.6);
    });
  }, [ensureAudioContext]);

  const playTypeTick = useCallback(() => {
    if (mutedRef.current) return;
    const ctx = ctxRef.current;
    if (!ctx || ctx.state !== 'running' || !masterGainRef.current) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(860 + Math.random() * 140, now);
    gain.gain.setValueAtTime(0.02, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.035);
    osc.connect(gain);
    gain.connect(masterGainRef.current);
    osc.start(now);
    osc.stop(now + 0.04);
  }, []);

  useEffect(() => {
    return () => {
      if (loopTimerRef.current) clearInterval(loopTimerRef.current);
      if (storyHowlRef.current) storyHowlRef.current.unload();
      if (celebrationHowlRef.current) celebrationHowlRef.current.unload();
      if (ctxRef.current) ctxRef.current.close().catch(() => {});
    };
  }, []);

  return {
    isPlaying,
    isMuted,
    isReady,
    activeTrackType,
    hasVoiceNote,
    bpm,
    beatDurationMs: Math.round(60000 / bpm),
    startMusic,
    toggleMute,
    setMusicIntensity,
    playPop,
    playWhoosh,
    playHeartbeat,
    playSparkle,
    playTypeTick,
  };
}
