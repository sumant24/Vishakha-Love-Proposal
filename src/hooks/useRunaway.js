import { useCallback, useEffect, useRef, useState } from 'react';
import { getRandomDodgePosition } from '../utils/helpers';

/**
 * Handles runaway NO button physics & safety nets for desktop hover proximity,
 * mobile touch-start / pointer-down interception, and keyboard focus escape.
 */
export function useRunaway({ yesBtnRef, onDodge }) {
  const buttonRef = useRef(null);
  const [hasEscaped, setHasEscaped] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [keyboardToast, setKeyboardToast] = useState(false);
  const lastDodgeTimeRef = useRef(0);

  const triggerDodge = useCallback(
    (pointerX = null, pointerY = null) => {
      const now = Date.now();
      if (now - lastDodgeTimeRef.current < 130) return;
      lastDodgeTimeRef.current = now;

      const btnRect = buttonRef.current?.getBoundingClientRect();
      const yesRect = yesBtnRef?.current?.getBoundingClientRect() || null;

      const next = getRandomDodgePosition({
        btnWidth: btnRect?.width || 112,
        btnHeight: btnRect?.height || 48,
        currentX: btnRect ? btnRect.left : position.x,
        currentY: btnRect ? btnRect.top : position.y,
        pointerX,
        pointerY,
        yesRect,
      });

      setHasEscaped(true);
      setPosition(next);
      onDodge?.();
    },
    [onDodge, position.x, position.y, yesBtnRef]
  );

  // Desktop proximity sensor (flee before cursor lands within ~95px)
  useEffect(() => {
    const handlePointerMove = (e) => {
      if (e.pointerType === 'touch') return;
      const btn = buttonRef.current;
      if (!btn) return;
      const rect = btn.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const radiusX = rect.width / 2 + 62;
      const radiusY = rect.height / 2 + 52;

      const dx = Math.abs(e.clientX - cx);
      const dy = Math.abs(e.clientY - cy);

      if (dx < radiusX && dy < radiusY) {
        triggerDodge(e.clientX, e.clientY);
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', handlePointerMove);
  }, [triggerDodge]);

  // Keep inside viewport on resize or orientation change
  useEffect(() => {
    if (!hasEscaped) return undefined;
    const clampToViewport = () => {
      const btnRect = buttonRef.current?.getBoundingClientRect();
      const w = btnRect?.width || 110;
      const h = btnRect?.height || 48;
      setPosition((prev) => ({
        x: Math.min(Math.max(16, prev.x), Math.max(16, window.innerWidth - w - 16)),
        y: Math.min(Math.max(36, prev.y), Math.max(36, window.innerHeight - h - 24)),
      }));
    };
    window.addEventListener('resize', clampToViewport);
    window.addEventListener('orientationchange', clampToViewport);
    return () => {
      window.removeEventListener('resize', clampToViewport);
      window.removeEventListener('orientationchange', clampToViewport);
    };
  }, [hasEscaped]);

  const handleTouchOrPointerDown = useCallback(
    (e) => {
      e.preventDefault();
      e.stopPropagation();
      const touch = e.touches?.[0];
      const px = touch ? touch.clientX : e.clientX ?? null;
      const py = touch ? touch.clientY : e.clientY ?? null;
      triggerDodge(px, py);
    },
    [triggerDodge]
  );

  const handleKeyboardAttempt = useCallback(
    (e) => {
      e.preventDefault();
      setKeyboardToast(true);
      setTimeout(() => setKeyboardToast(false), 1800);
      triggerDodge(null, null);
    },
    [triggerDodge]
  );

  const resetEscape = useCallback(() => {
    setHasEscaped(false);
    setPosition({ x: 0, y: 0 });
  }, []);

  return {
    buttonRef,
    hasEscaped,
    position,
    keyboardToast,
    handleTouchOrPointerDown,
    handleKeyboardAttempt,
    resetEscape,
  };
}

