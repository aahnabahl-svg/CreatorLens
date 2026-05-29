import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const STEPS = [
  { label: 'Parsing your analytics...', sub: 'Reading CSV structure and validating data' },
  { label: 'Identifying top performing content...', sub: 'Finding your highest engagement posts' },
  { label: 'Analyzing engagement patterns...', sub: 'Mapping day-of-week and time trends' },
  { label: 'Generating your strategy...', sub: 'Claude is crafting personalized insights' },
];

const CheckIcon = () => (
  <motion.svg
    width="14"
    height="14"
    viewBox="0 0 14 14"
    fill="none"
    initial={{ scale: 0, rotate: -10 }}
    animate={{ scale: 1, rotate: 0 }}
    transition={{ type: 'spring', stiffness: 400, damping: 15 }}
  >
    <circle cx="7" cy="7" r="6.5" fill="#C8FF00" />
    <motion.path
      d="M4 7l2 2 4-4"
      stroke="#0A0A0F"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      initial={{ pathLength: 0 }}
      animate={{ pathLength: 1 }}
      transition={{ duration: 0.3, delay: 0.1 }}
    />
  </motion.svg>
);

const SpinnerIcon = () => (
  <div className="w-3.5 h-3.5 rounded-full border-2 border-lime/20 border-t-lime animate-spin" />
);

export default function Processing({ step }) {
  const [displayStep, setDisplayStep] = useState(0);

  useEffect(() => {
    setDisplayStep(step);
  }, [step]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden">
      {/* Background orbs */}
      <div
        className="fixed rounded-full animate-orb-float-1 pointer-events-none"
        style={{
          width: 800,
          height: 800,
          top: '-20%',
          left: '-15%',
          background: 'radial-gradient(circle, rgba(200,255,0,0.055) 0%, transparent 60%)',
          filter: 'blur(50px)',
        }}
      />
      <div
        className="fixed rounded-full animate-orb-float-2 pointer-events-none"
        style={{
          width: 700,
          height: 700,
          bottom: '-15%',
          right: '-10%',
          background: 'radial-gradient(circle, rgba(124,58,237,0.08) 0%, transparent 60%)',
          filter: 'blur(50px)',
        }}
      />

      <div className="relative z-10 w-full max-w-md px-6">
        {/* Logo */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center mb-14"
        >
          <div className="w-14 h-14 rounded-2xl bg-lime flex items-center justify-center mb-4 shadow-lime-glow">
            <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
              <path d="M4 20L13 5l9 15H4z" fill="#0A0A0F"/>
            </svg>
          </div>
          <h2 className="font-syne font-bold text-xl text-warm-white">Analyzing your content</h2>
          <p className="text-warm-white/35 text-sm mt-1 font-dm">This takes about 10 seconds</p>
        </motion.div>

        {/* Steps */}
        <div className="space-y-3">
          {STEPS.map((s, i) => {
            const isDone = i < displayStep;
            const isActive = i === displayStep;
            const isPending = i > displayStep;

            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: isPending ? 0.3 : 1, x: 0 }}
                transition={{ duration: 0.4, delay: i * 0.08 }}
                className={`flex items-center gap-4 px-5 py-4 rounded-xl border transition-all duration-300 ${
                  isActive
                    ? 'bg-lime/5 border-lime/20'
                    : isDone
                    ? 'bg-bg-card border-border-card'
                    : 'bg-bg-card/50 border-border-card/30'
                }`}
              >
                <div className="shrink-0 w-5 flex items-center justify-center">
                  {isDone ? (
                    <CheckIcon />
                  ) : isActive ? (
                    <SpinnerIcon />
                  ) : (
                    <div className="w-3.5 h-3.5 rounded-full border-2 border-warm-white/15" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-dm font-medium leading-tight ${
                    isActive ? 'text-warm-white' : isDone ? 'text-warm-white/60' : 'text-warm-white/25'
                  }`}>
                    {s.label}
                  </p>
                  <AnimatePresence>
                    {isActive && (
                      <motion.p
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="text-warm-white/35 text-xs mt-0.5 font-dm"
                      >
                        {s.sub}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>

                {isDone && (
                  <motion.span
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-[10px] font-syne font-bold text-lime/60 tracking-wider uppercase shrink-0"
                  >
                    Done
                  </motion.span>
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Progress bar */}
        <div className="mt-8 h-1 bg-border-card rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-lime rounded-full"
            initial={{ width: '0%' }}
            animate={{ width: `${((displayStep + 0.6) / STEPS.length) * 100}%` }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          />
        </div>
        <div className="flex justify-between mt-2">
          <span className="text-warm-white/25 text-xs font-dm">{Math.round(((displayStep + 0.6) / STEPS.length) * 100)}%</span>
          <span className="text-warm-white/25 text-xs font-dm">Step {Math.min(displayStep + 1, STEPS.length)} of {STEPS.length}</span>
        </div>
      </div>
    </div>
  );
}
