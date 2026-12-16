import { createContext, useContext } from 'react';
import { useAudioEngine } from '../hooks/useAudio';

const AudioContext = createContext(null);

export function AudioProvider({ children }) {
  const audio = useAudioEngine();
  return <AudioContext.Provider value={audio}>{children}</AudioContext.Provider>;
}

export function useAudio() {
  const ctx = useContext(AudioContext);
  if (!ctx) throw new Error('useAudio must be used inside AudioProvider');
  return ctx;
}

