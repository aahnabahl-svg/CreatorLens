import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

const useCountUp = (target, duration = 1400) => {
  const [val, setVal] = useState(0);
  const rafRef = useRef(null);
  const startRef = useRef(null);

  useEffect(() => {
    if (typeof target !== 'number') return;
    startRef.current = null;

    const animate = (ts) => {
      if (!startRef.current) startRef.current = ts;
      const progress = Math.min((ts - startRef.current) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setVal(target * eased);
      if (progress < 1) rafRef.current = requestAnimationFrame(animate);
    };

    rafRef.current = requestAnimationFrame(animate);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [target, duration]);

  return val;
};

export default function MetricCard({ label, value, suffix = '', prefix = '', subtext, trend, icon, delay = 0, highlight = false }) {
  const numVal = typeof value === 'number' ? value : parseFloat(value) || 0;
  const animated = useCountUp(numVal);

  const displayVal = numVal >= 1000
    ? (animated >= 1000 ? `${(animated / 1000).toFixed(1)}K` : Math.round(animated).toLocaleString())
    : numVal % 1 !== 0
    ? animated.toFixed(2)
    : Math.round(animated).toString();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
      className={`metric-card ${highlight ? 'border-lime/30 shadow-lime-glow-sm' : ''}`}
    >
      <div className="flex items-start justify-between mb-4">
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${highlight ? 'bg-lime/10 text-lime' : 'bg-surface-2 text-warm-white/40'}`}>
          {icon}
        </div>
        {trend && (
          <span className={`flex items-center gap-1 text-xs font-dm font-medium ${trend > 0 ? 'text-lime' : 'text-coral'}`}>
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path
                d={trend > 0 ? 'M6 9V3M3 6l3-3 3 3' : 'M6 3v6M3 6l3 3 3-3'}
                stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
              />
            </svg>
            {Math.abs(trend).toFixed(1)}%
          </span>
        )}
      </div>

      <div className="mb-1">
        <span className="font-syne font-extrabold text-3xl text-warm-white leading-none">
          {prefix}{displayVal}{suffix}
        </span>
      </div>
      <p className="text-warm-white/40 text-xs font-dm font-medium uppercase tracking-wider">{label}</p>
      {subtext && <p className="text-warm-white/30 text-xs font-dm mt-2 leading-snug">{subtext}</p>}
    </motion.div>
  );
}
