import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Sparkles } from 'lucide-react';
import { MEMORY_PHOTOS } from '../../data/photos';

gsap.registerPlugin(ScrollTrigger);

function PolaroidCard({ photo }) {
  const [showStory, setShowStory] = useState(false);
  const [tiltStyle, setTiltStyle] = useState({ rotateX: 0, rotateY: 0 });

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTiltStyle({ rotateX: -y * 10, rotateY: x * 10 });
  };

  const resetTilt = () => setTiltStyle({ rotateX: 0, rotateY: 0 });

  return (
    <motion.article
      onMouseMove={handleMouseMove}
      onMouseLeave={resetTilt}
      onClick={() => setShowStory((s) => !s)}
      animate={{ rotateX: tiltStyle.rotateX, rotateY: tiltStyle.rotateY }}
      transition={{ type: 'spring', stiffness: 220, damping: 20 }}
      style={{ transform: `rotate(${photo.tilt}deg)` }}
      className="group relative w-[265px] shrink-0 cursor-pointer select-none rounded-2xl bg-white p-3.5 pb-5 shadow-[0_18px_40px_-14px_rgba(232,69,126,0.28)] ring-1 ring-[#FFD6E4] transition-shadow hover:shadow-[0_24px_48px_-12px_rgba(232,69,126,0.38)] sm:w-[295px]"
    >
      <div className="relative aspect-[4/4.2] w-full overflow-hidden rounded-xl bg-[#FFF5F8]">
        <img
          src={photo.src}
          alt={photo.alt}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {/* Soft pink tint overlay */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#FF6F9F]/15 via-transparent to-white/10" />

        {/* Tap/Click memory note overlay */}
        {showStory && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 flex flex-col items-center justify-center bg-[#5A3A46]/80 p-5 text-center text-white backdrop-blur-xs"
          >
            <Sparkles className="mb-2 h-5 w-5 text-[#FFB3CC]" />
            <p className="text-sm leading-relaxed">{photo.story}</p>
            <span className="mt-3 text-[11px] text-[#FFD6E4]">Tap again to close</span>
          </motion.div>
        )}
      </div>

      <div className="mt-3.5 px-1 text-left">
        <span className="text-[11px] font-semibold tracking-wider text-[#FF6F9F] uppercase">
          {photo.date}
        </span>
        <p className="font-handwritten mt-0.5 text-xl font-bold text-[#5A3A46]">
          {photo.caption}
        </p>
        <p className="mt-1 text-[11px] text-[#5A3A46]/55">Tap polaroid to read note 💌</p>
      </div>
    </motion.article>
  );
}

export default function MemoriesGallery() {
  const containerRef = useRef(null);
  const trackRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    const track = trackRef.current;
    if (!container || !track) return undefined;

    const mm = gsap.matchMedia();

    mm.add('(min-width: 768px)', () => {
      const getScrollAmount = () => -(track.scrollWidth - window.innerWidth + 120);

      gsap.to(track, {
        x: getScrollAmount,
        ease: 'none',
        scrollTrigger: {
          trigger: container,
          start: 'top top',
          end: () => `+=${Math.max(600, track.scrollWidth - window.innerWidth + 240)}`,
          pin: true,
          scrub: 0.9,
          invalidateOnRefresh: true,
        },
      });
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={containerRef}
      className="relative z-10 overflow-hidden py-16 md:flex md:min-h-[100dvh] md:flex-col md:justify-center md:py-10"
    >
      <div className="mx-auto mb-8 max-w-2xl px-5 text-center">
        <span className="inline-block rounded-full bg-white/80 px-4 py-1 text-xs font-semibold tracking-wider text-[#E8457E] uppercase ring-1 ring-[#FFD6E4]">
          Sweet Moments
        </span>
        <h2 className="font-romantic mt-3 text-3xl font-bold text-[#5A3A46] sm:text-4xl">
          Little Polaroids Of Us 🌸
        </h2>
        <p className="mt-2 text-sm text-[#5A3A46]/75">
          Tap any polaroid to peek at the secret note behind it
        </p>
      </div>

      {/* Horizontal swipe on mobile, GSAP horizontal scroll on desktop */}
      <div
        ref={trackRef}
        className="no-scrollbar flex items-center gap-6 overflow-x-auto px-6 py-6 md:overflow-visible md:px-16"
      >
        {MEMORY_PHOTOS.map((photo) => (
          <PolaroidCard key={photo.id} photo={photo} />
        ))}
      </div>
    </section>
  );
}

