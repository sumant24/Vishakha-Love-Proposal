import { motion } from 'framer-motion';

/**
 * Custom pastel-pink & cream steamed Ukadicha Modak SVG illustration.
 * Optional `steaming` prop renders gentle rising steam wisps.
 */
export default function ModakIcon({ className = 'h-12 w-12', steaming = false }) {
  return (
    <div className={`relative inline-flex items-center justify-center ${className}`}>
      {steaming && (
        <div
          className="pointer-events-none absolute -top-4 inset-x-0 flex justify-center gap-1.5"
          aria-hidden="true"
        >
          {[0, 1, 2].map((i) => (
            <motion.span
              key={i}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: [0, 0.75, 0], y: [-2, -14], x: [0, i % 2 === 0 ? 3 : -3] }}
              transition={{
                duration: 2.1,
                repeat: Infinity,
                delay: i * 0.55,
                ease: 'easeInOut',
              }}
              className="h-3.5 w-1 rounded-full bg-white/90 blur-[0.6px]"
            />
          ))}
        </div>
      )}

      <svg
        viewBox="0 0 64 64"
        className="h-full w-full drop-shadow-[0_6px_14px_rgba(232,69,126,0.3)]"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="modakBody" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFF8FB" />
            <stop offset="45%" stopColor="#FFD6E4" />
            <stop offset="100%" stopColor="#FF85B0" />
          </linearGradient>
          <linearGradient id="modakTip" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#E8457E" />
            <stop offset="100%" stopColor="#FFB3CC" />
          </linearGradient>
        </defs>

        {/* Soft base shadow */}
        <ellipse cx="32" cy="55" rx="18" ry="4" fill="#FFB3CC" opacity="0.45" />

        {/* Main pleated modak silhouette */}
        <path
          d="M32 7 C35 15 41 21 47 28 C53 35 55 44 50 50 C45 55 19 55 14 50 C9 44 11 35 17 28 C23 21 29 15 32 7 Z"
          fill="url(#modakBody)"
          stroke="#FFFFFF"
          strokeWidth="2"
          strokeLinejoin="round"
        />

        {/* Delicate steamed pleats */}
        <path
          d="M32 10 C31 24 27 38 23 52"
          fill="none"
          stroke="#FF6F9F"
          strokeWidth="1.4"
          strokeLinecap="round"
          opacity="0.48"
        />
        <path
          d="M32 10 C33 24 37 38 41 52"
          fill="none"
          stroke="#FF6F9F"
          strokeWidth="1.4"
          strokeLinecap="round"
          opacity="0.48"
        />
        <path
          d="M32 11 C25 25 18 37 16 49"
          fill="none"
          stroke="#E8457E"
          strokeWidth="1.2"
          strokeLinecap="round"
          opacity="0.35"
        />
        <path
          d="M32 11 C39 25 46 37 48 49"
          fill="none"
          stroke="#E8457E"
          strokeWidth="1.2"
          strokeLinecap="round"
          opacity="0.35"
        />
        <path
          d="M32 11 L32 53"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="1.6"
          strokeLinecap="round"
          opacity="0.7"
        />

        {/* Little sweet pink tip */}
        <circle cx="32" cy="9" r="2.6" fill="url(#modakTip)" />
      </svg>
    </div>
  );
}

