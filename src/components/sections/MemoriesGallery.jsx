import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ChevronLeft, ChevronRight, Sparkles, X } from 'lucide-react';
import { MEMORY_PHOTOS } from '../../data/photos';
import { SITE_CONFIG } from '../../data/content';
import { useAudio } from '../../context/AudioContext';

gsap.registerPlugin(ScrollTrigger);

function ScrapbookImage({ photo, className = '' }) {
  const [loaded, setLoaded] = useState(false);

  return (
    <div className={`relative overflow-hidden bg-[#FFF5F8] ${className}`}>
      {/* Blurred placeholder while full WebP loads */}
      <img
        src={photo.blur}
        alt=""
        aria-hidden="true"
        className={`absolute inset-0 h-full w-full scale-110 object-cover blur-md transition-opacity duration-500 ${
          loaded ? 'opacity-0' : 'opacity-100'
        }`}
      />
      <img
        src={photo.src}
        alt={photo.alt}
        loading="lazy"
        onLoad={() => setLoaded(true)}
        className={`relative h-full w-full object-cover transition-all duration-700 group-hover:scale-105 ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
      {/* Consistent soft pink tint overlay so mixed lighting blends as one set */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#FF6F9F]/18 via-transparent to-[#FFF5F8]/12" />
    </div>
  );
}

function ScrapbookPolaroid({ photo, index, onSelect }) {
  const [tiltStyle, setTiltStyle] = useState({ rotateX: 0, rotateY: 0 });
  const isLeft = index % 2 === 0;

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTiltStyle({ rotateX: -y * 8, rotateY: x * 8 });
  };

  return (
    <motion.div
      initial={{
        opacity: 0,
        x: isLeft ? -36 : 36,
        y: 26,
        scale: 0.94,
      }}
      whileInView={{
        opacity: 1,
        x: 0,
        y: 0,
        scale: 1,
      }}
      viewport={{ once: true, amount: 0.22 }}
      transition={{ duration: 0.7, ease: 'easeOut' }}
      className={`relative flex w-full ${
        isLeft ? 'justify-start md:pr-[52%]' : 'justify-end md:pl-[52%]'
      }`}
    >
      {/* Pin node on center winding path (desktop) */}
      <span
        className="absolute top-12 left-1/2 hidden h-5 w-5 -translate-x-1/2 items-center justify-center rounded-full bg-white shadow-md ring-2 ring-[#FF6F9F] md:flex"
        aria-hidden="true"
      >
        <span className="h-2.5 w-2.5 rounded-full bg-[#E8457E]" />
      </span>

      <motion.article
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setTiltStyle({ rotateX: 0, rotateY: 0 })}
        onClick={() => onSelect(index)}
        animate={{ rotateX: tiltStyle.rotateX, rotateY: tiltStyle.rotateY }}
        whileHover={{ y: -6, scale: 1.02 }}
        whileTap={{ scale: 0.97 }}
        transition={{ type: 'spring', stiffness: 220, damping: 20 }}
        style={{ transform: `rotate(${photo.tilt}deg)` }}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelect(index);
          }
        }}
        aria-label={`Open memory: ${photo.caption}`}
        className="group relative w-full max-w-[330px] cursor-pointer select-none rounded-2xl border-2 border-white bg-white p-3.5 pb-5 shadow-[0_20px_42px_-14px_rgba(232,69,126,0.3)] ring-1 ring-[#FFD6E4] sm:max-w-[355px]"
      >
        {/* Washi tape strips on corners */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-2.5 left-5 z-10 h-5 w-16 -rotate-6 rounded-xs bg-[#FFB3CC]/65 shadow-xs backdrop-blur-xs"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-2 right-5 z-10 h-5 w-14 rotate-6 rounded-xs bg-[#FFD6E4]/80 shadow-xs backdrop-blur-xs"
        />

        {/* Tiny floating doodle */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-3 -bottom-2 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white text-lg shadow-sm ring-1 ring-[#FFD6E4]"
        >
          {photo.doodle}
        </span>

        <ScrapbookImage photo={photo} className="aspect-[4/4.3] w-full rounded-xl" />

        <div className="mt-3.5 px-1 text-left">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold tracking-wider text-[#FF6F9F] uppercase">
              {photo.date}
            </span>
            <span className="text-[11px] text-[#5A3A46]/55">Tap to enlarge 💕</span>
          </div>
          <p className="font-handwritten mt-1 text-2xl font-bold text-[#5A3A46]">
            {photo.caption}
          </p>
          <p className="font-marathi mt-0.5 text-xs font-medium text-[#E8457E]">
            {photo.marathi}
          </p>
        </div>
      </motion.article>
    </motion.div>
  );
}

export default function MemoriesGallery() {
  const { playPop, playSparkle } = useAudio();
  const sectionRef = useRef(null);
  const pathRef = useRef(null);
  const walkerRef = useRef(null);

  const [selectedIdx, setSelectedIdx] = useState(null);

  // Draw winding dotted path + walk Vishakha's sticker down it as she scrolls
  useEffect(() => {
    const section = sectionRef.current;
    const path = pathRef.current;
    const walker = walkerRef.current;
    if (!section || !path) return undefined;

    const ctx = gsap.context(() => {
      const length = path.getTotalLength();
      gsap.set(path, { strokeDasharray: `8 10`, strokeDashoffset: length });

      gsap.to(path, {
        strokeDashoffset: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top 60%',
          end: 'bottom 80%',
          scrub: 0.6,
          onUpdate: (self) => {
            if (!walker) return;
            const pt = path.getPointAtLength(self.progress * length);
            walker.style.left = `${(pt.x / 200) * 100}%`;
            walker.style.top = `${(pt.y / 1400) * 100}%`;
          },
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const openMemory = (idx) => {
    playPop();
    playSparkle();
    setSelectedIdx(idx);
    try {
      confetti({
        particleCount: 18,
        spread: 55,
        origin: { y: 0.55 },
        colors: ['#FF6F9F', '#FFB3CC', '#E8457E', '#FFFFFF'],
      });
    } catch {
      // ignore
    }
  };

  const selectedPhoto = selectedIdx !== null ? MEMORY_PHOTOS[selectedIdx] : null;

  return (
    <section ref={sectionRef} className="relative z-10 overflow-hidden px-5 py-20">
      <div className="mx-auto mb-14 max-w-2xl text-center">
        <span className="inline-block rounded-full bg-white/80 px-4 py-1 text-xs font-semibold tracking-wider text-[#E8457E] uppercase ring-1 ring-[#FFD6E4]">
          Our Memory Path
        </span>
        <h2 className="font-romantic mt-3 text-3xl font-bold text-[#5A3A46] sm:text-4xl">
          Every Step To Us 🌸
        </h2>
        <p className="mt-2 text-sm text-[#5A3A46]/75">
          Scroll down the path and tap any polaroid to lift it up 💌
        </p>
      </div>

      {/* Winding Memory Path Container */}
      <div className="relative mx-auto max-w-4xl">
        {/* Center Winding Dotted SVG Path (desktop & subtle center guide on mobile) */}
        <div
          className="pointer-events-none absolute inset-y-0 left-1/2 w-[180px] -translate-x-1/2 opacity-80"
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 200 1400"
            preserveAspectRatio="none"
            className="h-full w-full"
          >
            <path
              ref={pathRef}
              d="M100 0 C 185 110, 15 230, 100 350 C 185 470, 15 590, 100 710 C 185 830, 15 950, 100 1070 C 185 1190, 15 1300, 100 1400"
              fill="none"
              stroke="#FF6F9F"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          </svg>

          {/* Sticker walking along the winding path */}
          <img
            ref={walkerRef}
            src={SITE_CONFIG.stickers.small}
            alt=""
            className="sticker-glow absolute top-0 left-1/2 hidden h-11 w-11 -translate-x-1/2 -translate-y-1/2 object-contain md:block"
          />
        </div>

        {/* Polaroid Scrapbook Cards pinned along the path */}
        <div className="relative z-10 space-y-12 sm:space-y-16">
          {MEMORY_PHOTOS.map((photo, idx) => (
            <ScrapbookPolaroid
              key={photo.id}
              photo={photo}
              index={idx}
              onSelect={openMemory}
            />
          ))}
        </div>
      </div>

      {/* Enlarged Polaroid Lightbox Modal */}
      <AnimatePresence>
        {selectedPhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedIdx(null)}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-[#5A3A46]/70 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.88, y: 20, rotate: -2 }}
              animate={{ scale: 1, y: 0, rotate: 0 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md rounded-3xl bg-white p-4 pb-6 shadow-2xl ring-2 ring-[#FFD6E4] sm:p-5"
            >
              <button
                type="button"
                onClick={() => setSelectedIdx(null)}
                aria-label="Close enlarged photo"
                className="absolute top-3 right-3 z-20 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/90 text-[#5A3A46] shadow-md ring-1 ring-[#FFD6E4] hover:text-[#E8457E]"
              >
                <X className="h-4 w-4" />
              </button>

              <ScrapbookImage
                photo={selectedPhoto}
                className="max-h-[58dvh] w-full rounded-2xl"
              />

              <div className="mt-4 px-1 text-center">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF5F8] px-3 py-0.5 text-[11px] font-semibold text-[#E8457E]">
                  <Sparkles className="h-3 w-3" /> {selectedPhoto.date}
                </span>
                <h3 className="font-handwritten mt-1.5 text-3xl font-bold text-[#5A3A46]">
                  {selectedPhoto.caption}
                </h3>
                <p className="font-marathi mt-1 text-sm font-semibold text-[#E8457E]">
                  {selectedPhoto.marathi}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[#5A3A46]/85">
                  {selectedPhoto.story}
                </p>

                <div className="mt-5 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => {
                      playPop();
                      setSelectedIdx(
                        (selectedIdx - 1 + MEMORY_PHOTOS.length) % MEMORY_PHOTOS.length
                      );
                    }}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#FFF5F8] px-4 py-2 text-xs font-semibold text-[#E8457E] ring-1 ring-[#FFB3CC]"
                  >
                    <ChevronLeft className="h-4 w-4" /> Prev
                  </button>

                  <span className="text-xs font-medium text-[#5A3A46]/60">
                    {selectedIdx + 1} / {MEMORY_PHOTOS.length}
                  </span>

                  <button
                    type="button"
                    onClick={() => {
                      playPop();
                      setSelectedIdx((selectedIdx + 1) % MEMORY_PHOTOS.length);
                    }}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#FFF5F8] px-4 py-2 text-xs font-semibold text-[#E8457E] ring-1 ring-[#FFB3CC]"
                  >
                    Next <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
