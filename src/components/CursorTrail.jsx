import { useEffect, useRef } from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion';

export default function CursorTrail() {
  const canvasRef = useRef(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) return undefined;
    // Desktop fine pointer only
    if (typeof window === 'undefined' || !window.matchMedia('(pointer: fine)').matches) {
      return undefined;
    }

    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);
    const trail = [];
    let lastAdd = 0;
    let rafId = null;

    const onMove = (e) => {
      const now = performance.now();
      if (now - lastAdd < 38) return;
      lastAdd = now;
      trail.push({
        x: e.clientX,
        y: e.clientY,
        size: 6 + Math.random() * 5,
        alpha: 0.75,
        vx: (Math.random() - 0.5) * 0.7,
        vy: -0.6 - Math.random() * 0.8,
        color: Math.random() > 0.5 ? '#FF6F9F' : '#E8457E',
      });
      if (trail.length > 26) trail.shift();
    };

    const draw = () => {
      if (!document.hidden) {
        ctx.clearRect(0, 0, width, height);
        for (let i = trail.length - 1; i >= 0; i--) {
          const p = trail[i];
          p.x += p.vx;
          p.y += p.vy;
          p.alpha -= 0.022;
          if (p.alpha <= 0) {
            trail.splice(i, 1);
            continue;
          }
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          const s = p.size * 0.5;
          ctx.moveTo(0, s * 0.65);
          ctx.bezierCurveTo(-s * 1.1, -s * 0.1, -s * 0.65, -s * 1.1, 0, -s * 0.4);
          ctx.bezierCurveTo(s * 0.65, -s * 1.1, s * 1.1, -s * 0.1, 0, s * 0.65);
          ctx.fill();
          ctx.restore();
        }
      }
      rafId = requestAnimationFrame(draw);
    };

    const onResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    draw();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('resize', onResize);
    };
  }, [reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-40 hidden md:block"
      aria-hidden="true"
    />
  );
}

