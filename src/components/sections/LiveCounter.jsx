import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { COUNTER_CONTENT, SITE_CONFIG } from '../../data/content';
import { formatDurationParts } from '../../utils/helpers';

export default function LiveCounter() {
  const [timeParts, setTimeParts] = useState(() =>
    formatDurationParts(SITE_CONFIG.firstMetDate)
  );

  useEffect(() => {
    const id = setInterval(() => {
      setTimeParts(formatDurationParts(SITE_CONFIG.firstMetDate));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const units = [
    { label: 'Days', value: timeParts.days },
    { label: 'Hours', value: String(timeParts.hours).padStart(2, '0') },
    { label: 'Minutes', value: String(timeParts.minutes).padStart(2, '0') },
    { label: 'Seconds', value: String(timeParts.seconds).padStart(2, '0') },
  ];

  return (
    <section className="relative z-10 px-5 py-20">
      <div className="mx-auto max-w-4xl text-center">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7 }}
        >
          <span className="inline-block rounded-full bg-white/80 px-4 py-1 text-xs font-semibold tracking-wider text-[#E8457E] uppercase ring-1 ring-[#FFD6E4]">
            Time Together
          </span>
          <h2 className="font-romantic mt-3 text-3xl font-bold text-[#5A3A46] sm:text-4xl">
            {COUNTER_CONTENT.heading}
          </h2>
          <p className="mt-2 text-sm text-[#5A3A46]/75 sm:text-base">
            {COUNTER_CONTENT.subtext}
          </p>
        </motion.div>

        {/* Live Ticking Timer */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="glass-card-strong mx-auto mt-8 max-w-2xl rounded-3xl p-4 sm:p-7"
        >
          <div className="grid grid-cols-4 gap-2.5 sm:gap-5">
            {units.map((u) => (
              <div
                key={u.label}
                className="flex flex-col items-center justify-center rounded-2xl bg-[#FFF5F8]/90 py-3.5 ring-1 ring-[#FFD6E4]/80 sm:py-5"
              >
                <span className="font-romantic text-2xl font-bold text-[#E8457E] sm:text-4xl">
                  {u.value}
                </span>
                <span className="mt-1 text-[11px] font-medium tracking-wider text-[#5A3A46]/75 uppercase sm:text-xs">
                  {u.label}
                </span>
              </div>
            ))}
          </div>
          <p className="mt-4 inline-block rounded-full bg-[#FFF5F8] px-4 py-1 text-xs font-medium text-[#E8457E] ring-1 ring-[#FFD6E4]">
            🌸 {COUNTER_CONTENT.sinceLabel}
          </p>
        </motion.div>

        {/* Playful Stat Cards */}
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {COUNTER_CONTENT.stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.55, delay: i * 0.12 }}
              className="glass-card rounded-2xl p-6 text-center"
            >
              <p className="font-handwritten text-4xl font-bold text-[#E8457E]">{stat.value}</p>
              <p className="mt-2 text-sm font-semibold text-[#5A3A46]">{stat.label}</p>
              <p className="mt-1 text-xs text-[#5A3A46]/70">{stat.note}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

