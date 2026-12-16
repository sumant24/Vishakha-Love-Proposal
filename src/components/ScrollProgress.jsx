import { useEffect, useState } from 'react';
import { SITE_CONFIG } from '../data/content';

export default function ScrollProgress() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const update = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setProgress(0);
        return;
      }
      const pct = Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100));
      setProgress(pct);
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  return (
    <div
      className="pointer-events-none fixed top-0 left-0 right-0 z-50 h-2 bg-[#FFD6E4]/45 backdrop-blur-xs"
      aria-hidden="true"
    >
      <div
        className="relative h-full rounded-r-full bg-gradient-to-r from-[#FFB3CC] via-[#FF6F9F] to-[#E8457E] transition-[width] duration-75"
        style={{ width: `${progress}%` }}
      >
        <img
          src={SITE_CONFIG.stickers.small}
          alt=""
          className="sticker-glow absolute -right-4 -top-1.5 h-8 w-8 object-contain"
        />
      </div>
    </div>
  );
}
