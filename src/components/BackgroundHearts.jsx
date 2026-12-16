import { useEffect, useRef } from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion';

export default function BackgroundHearts() {
  const canvasRef = useRef(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let animId = null;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const isMobile = width < 768;
    const count = reducedMotion ? 14 : isMobile ? 34 : 72;

    const palette = ['#FFB3CC', '#FF6F9F', '#FFD6E4', '#E8457E', '#FF9EC0'];

    const createParticle = (randomY = true) => {
      const rand = Math.random();
      const kind =
        rand > 0.89 ? 'sparkle' : rand > 0.82 ? 'kiss' : rand > 0.72 ? 'modak' : 'heart';
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : height + 20 + Math.random() * 80,
        size:
          kind === 'sparkle'
            ? 5 + Math.random() * 6
            : kind === 'modak'
            ? 12 + Math.random() * 9
            : 8 + Math.random() * 14,
        speedY: reducedMotion ? 0.15 : 0.35 + Math.random() * 0.85,
        swayAmp: 0.4 + Math.random() * 1.1,
        swayFreq: 0.008 + Math.random() * 0.014,
        phase: Math.random() * Math.PI * 2,
        opacity: 0.18 + Math.random() * 0.42,
        color: palette[Math.floor(Math.random() * palette.length)],
        rotation: (Math.random() - 0.5) * 0.5,
        kind,
      };
    };

    const particles = Array.from({ length: count }, () => createParticle(true));

    const drawHeart = (x, y, size, color, alpha, rot) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.beginPath();
      const s = size * 0.5;
      ctx.moveTo(0, s * 0.65);
      ctx.bezierCurveTo(-s * 1.15, -s * 0.1, -s * 0.65, -s * 1.15, 0, -s * 0.4);
      ctx.bezierCurveTo(s * 0.65, -s * 1.15, s * 1.15, -s * 0.1, 0, s * 0.65);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const drawSparkle = (x, y, size, color, alpha, rot) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.beginPath();
      const s = size * 0.55;
      ctx.moveTo(0, -s);
      ctx.quadraticCurveTo(0, 0, s, 0);
      ctx.quadraticCurveTo(0, 0, 0, s);
      ctx.quadraticCurveTo(0, 0, -s, 0);
      ctx.quadraticCurveTo(0, 0, 0, -s);
      ctx.fill();
      ctx.restore();
    };

    const drawKiss = (x, y, size, alpha, rot) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.globalAlpha = alpha * 0.85;
      ctx.font = `${Math.round(size * 1.1)}px serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('💋', 0, 0);
      ctx.restore();
    };

    const drawModak = (x, y, size, alpha, rot) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot * 0.6);
      ctx.globalAlpha = alpha * 0.95;
      const r = size * 0.55;
      ctx.fillStyle = '#FFD6E4';
      ctx.strokeStyle = '#FF85B0';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.15);
      ctx.bezierCurveTo(r * 0.75, -r * 0.3, r * 1.05, r * 0.45, r * 0.72, r * 0.85);
      ctx.quadraticCurveTo(0, r * 1.1, -r * 0.72, r * 0.85);
      ctx.bezierCurveTo(-r * 1.05, r * 0.45, -r * 0.75, -r * 0.3, 0, -r * 1.15);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Tiny pleats
      ctx.strokeStyle = '#FF6F9F';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.95);
      ctx.quadraticCurveTo(-r * 0.28, r * 0.1, -r * 0.32, r * 0.82);
      ctx.moveTo(0, -r * 0.95);
      ctx.quadraticCurveTo(r * 0.28, r * 0.1, r * 0.32, r * 0.82);
      ctx.stroke();
      ctx.restore();
    };

    let tick = 0;
    const render = () => {
      if (document.hidden) {
        animId = requestAnimationFrame(render);
        return;
      }

      ctx.clearRect(0, 0, width, height);
      tick += 1;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.y -= p.speedY;
        p.x += Math.sin(tick * p.swayFreq + p.phase) * p.swayAmp;

        if (p.y < -30) {
          particles[i] = createParticle(false);
        }

        if (p.kind === 'heart') {
          drawHeart(p.x, p.y, p.size, p.color, p.opacity, p.rotation);
        } else if (p.kind === 'modak') {
          drawModak(p.x, p.y, p.size, p.opacity, p.rotation);
        } else if (p.kind === 'sparkle') {
          drawSparkle(p.x, p.y, p.size, '#FFFFFF', p.opacity + 0.15, p.rotation + tick * 0.01);
        } else {
          drawKiss(p.x, p.y, p.size, p.opacity, p.rotation);
        }
      }

      animId = requestAnimationFrame(render);
    };

    render();

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize, { passive: true });

    return () => {
      if (animId) cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, [reducedMotion]);

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      {/* Drifting soft blush orbs */}
      <div
        className="absolute -top-24 -left-24 h-80 w-80 rounded-full opacity-55 blur-3xl animate-gentle-float"
        style={{ background: 'radial-gradient(circle, #FFD6E4 0%, transparent 70%)' }}
      />
      <div
        className="absolute top-1/3 -right-24 h-96 w-96 rounded-full opacity-45 blur-3xl animate-gentle-float"
        style={{
          background: 'radial-gradient(circle, #FFB3CC 0%, transparent 70%)',
          animationDelay: '1.8s',
        }}
      />
      <div
        className="absolute -bottom-24 left-1/4 h-80 w-80 rounded-full opacity-50 blur-3xl animate-gentle-float"
        style={{
          background: 'radial-gradient(circle, #FFE0EC 0%, transparent 70%)',
          animationDelay: '3.2s',
        }}
      />
      <canvas ref={canvasRef} className="h-full w-full" />
    </div>
  );
}

