import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { getPersonalization } from '../utils/helpers';

export const APP_STAGES = {
  GATE: 'GATE',
  STORY: 'STORY',
  PROPOSAL: 'PROPOSAL',
  CELEBRATING: 'CELEBRATING',
  FINAL: 'FINAL',
};

const StageContext = createContext(null);

export function StageProvider({ children }) {
  const [appStage, setAppStage] = useState(APP_STAGES.GATE);
  const [noDodgeCount, setNoDodgeCount] = useState(0);
  const [miniGameUnlocked, setMiniGameUnlocked] = useState(false);
  const [acceptedAt, setAcceptedAt] = useState(null);

  const personalization = useMemo(() => getPersonalization(), []);

  const incrementDodge = useCallback(() => {
    setNoDodgeCount((c) => c + 1);
  }, []);

  const replayExperience = useCallback(() => {
    setNoDodgeCount(0);
    setAppStage(APP_STAGES.STORY);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const value = useMemo(
    () => ({
      appStage,
      setAppStage,
      noDodgeCount,
      incrementDodge,
      miniGameUnlocked,
      setMiniGameUnlocked,
      acceptedAt,
      setAcceptedAt,
      personalization,
      replayExperience,
    }),
    [
      appStage,
      noDodgeCount,
      incrementDodge,
      miniGameUnlocked,
      acceptedAt,
      personalization,
      replayExperience,
    ]
  );

  return <StageContext.Provider value={value}>{children}</StageContext.Provider>;
}

export function useStage() {
  const ctx = useContext(StageContext);
  if (!ctx) throw new Error('useStage must be used inside StageProvider');
  return ctx;
}

