import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CONSTELLATION_STORY } from '../../data/content';

gsap.registerPlugin(ScrollTrigger);

const CONSTELLATION_STARS = [
  { x: 200, y: 80 },
  { x: 145, y: 50 },
  { x: 90, y: 75 },
  { x: 85, y: 135 },
  { x: 140, y: 195 },
  { x: 200, y: 245 },
  { x: 260, y: 195 },
  { x: 315, y: 135 },
  { x: 310, y: 75 },
  { x: 255, y: 50 },
  { x: 200, y: 80 },
];

export default function ConstellationStory() {
  const sectionRef = useRef(null);
  const pathRef = useRef(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return undefined;

    const ctx = gsap.context(() => {
      const words = el.querySelectorAll('.scrub-word');
      gsap.fromTo(
        words,
        { color: '#E8BFD0', opacity: 0.45 },
        {
          color: '#E8457E',
          opacity: 1,
          stagger: 0.08,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top 65%',
            end: 'bottom 65%',
            scrub: 0.7,
          },
        }
      );

      if (pathRef.current) {
        const len = pathRef.current.getTotalLength();
        gsap.set(pathRef.current, { strokeDasharray: len, strokeDashoffset: len });
        gsap.to(pathRef.current, {
          strokeDashoffset: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top 75%',
            end: 'bottom 70%',
            scrub: 0.8,
          },
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const pathD = CONSTELLATION_STARS.map(
    (pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x} ${pt.y}`
  ).join(' ');

  return (
    <section
      id="constellation-story"
      ref={sectionRef}
      className="relative z-10 flex min-h-[95dvh] flex-col items-center justify-center px-5 py-20"
    >
      {/* Pink Twilight Heart Constellation */}
      <div className="pointer-events-none relative mb-6 flex justify-center">
        <svg
          viewBox="0 0 400 280"
          className="h-44 w-64 opacity-85 drop-shadow-[0_0_16px_rgba(255,111,159,0.35)] sm:h-52 sm:w-80"
          aria-hidden="true"
        >
          <path
            ref={pathRef}
            d={pathD}
            fill="none"
            stroke="#FF6F9F"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {CONSTELLATION_STARS.slice(0, -1).map((pt, idx) => (
            <g key={idx}>
              <circle cx={pt.x} cy={pt.y} r="6" fill="#FFD6E4" opacity="0.7" />
              <circle cx={pt.x} cy={pt.y} r="3" fill="#E8457E" />
            </g>
          ))}
          {/* Subtle 'V' star accent in center */}
          <path
            d="M 176 118 L 200 165 L 224 118"
            fill="none"
            stroke="#FFB3CC"
            strokeWidth="2"
            strokeDasharray="4 4"
            strokeLinecap="round"
          />
        </svg>
      </div>

      <div className="glass-card mx-auto max-w-2xl rounded-[2rem] px-6 py-10 text-center sm:px-12 sm:py-14">
        <span className="inline-block rounded-full bg-[#FFF5F8] px-4 py-1 text-xs font-semibold tracking-wider text-[#FF6F9F] uppercase">
          {CONSTELLATION_STORY.tag}
        </span>

        <p className="font-marathi mt-3 text-lg font-medium text-[#E8457E]">
          {CONSTELLATION_STORY.marathiLine}
        </p>

        <div className="font-romantic mt-6 space-y-4 text-xl font-medium leading-relaxed sm:text-2xl">
          {CONSTELLATION_STORY.lines.map((line, lIdx) => (
            <p key={lIdx} className="leading-relaxed">
              {line.split(' ').map((word, wIdx) => (
                <span key={wIdx} className="scrub-word inline-block mr-[0.28em]">
                  {word}
                </span>
              ))}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}

