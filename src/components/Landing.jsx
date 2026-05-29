import { useState, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const OrbBackground = () => (
  <div className="fixed inset-0 pointer-events-none overflow-hidden">
    <div
      className="absolute rounded-full animate-orb-float-1"
      style={{
        width: 700,
        height: 700,
        top: '-10%',
        left: '-5%',
        background: 'radial-gradient(circle, rgba(200,255,0,0.07) 0%, transparent 65%)',
        filter: 'blur(40px)',
      }}
    />
    <div
      className="absolute rounded-full animate-orb-float-2"
      style={{
        width: 600,
        height: 600,
        bottom: '5%',
        right: '-8%',
        background: 'radial-gradient(circle, rgba(124,58,237,0.1) 0%, transparent 65%)',
        filter: 'blur(50px)',
      }}
    />
    <div
      className="absolute rounded-full"
      style={{
        width: 400,
        height: 400,
        top: '50%',
        left: '50%',
        transform: 'translate(-50%,-50%)',
        background: 'radial-gradient(circle, rgba(200,255,0,0.03) 0%, transparent 70%)',
        filter: 'blur(60px)',
      }}
    />
  </div>
);

const ErrorToast = ({ message, onDismiss }) => {
  useEffect(() => {
    const t = setTimeout(onDismiss, 8000);
    return () => clearTimeout(t);
  }, [onDismiss]);
  return (
  <motion.div
    initial={{ opacity: 0, y: -16, scale: 0.97 }}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    exit={{ opacity: 0, y: -16, scale: 0.97 }}
    className="fixed top-5 right-5 z-50 max-w-sm bg-[#1C1010] border border-[#4A1A1A] text-[#FF9B9B] rounded-xl px-5 py-4 flex items-start gap-3 shadow-xl"
  >
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="shrink-0 mt-0.5">
      <circle cx="9" cy="9" r="8" stroke="#FF6B6B" strokeWidth="1.5"/>
      <path d="M9 5v5M9 12.5v.5" stroke="#FF6B6B" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
    <p className="text-sm leading-snug flex-1">{message}</p>
    <button onClick={onDismiss} className="text-[#FF9B9B]/50 hover:text-[#FF9B9B] transition-colors ml-1">
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
        <path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    </button>
  </motion.div>
  );
};

const PlatformTab = ({ label, icon, active, onClick }) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-2.5 px-5 py-2.5 rounded-xl font-syne font-semibold text-sm transition-all duration-200 ${
      active
        ? 'bg-lime text-bg-primary shadow-lime-glow-sm'
        : 'text-warm-white/50 hover:text-warm-white hover:bg-white/5'
    }`}
  >
    {icon}
    {label}
  </button>
);

const InstagramIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
    <rect x="2" y="2" width="20" height="20" rx="6" stroke="currentColor" strokeWidth="1.8"/>
    <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.8"/>
    <circle cx="17.5" cy="6.5" r="1" fill="currentColor"/>
  </svg>
);

const TikTokIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.82a8.19 8.19 0 0 0 4.77 1.52V6.89a4.85 4.85 0 0 1-1-.2z"/>
  </svg>
);

const UploadZone = ({ platform, onFile, active, onDragActive }) => {
  const inputRef = useRef(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [fileName, setFileName] = useState(null);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragOver(false);
    onDragActive(false);
    const file = e.dataTransfer.files[0];
    if (file?.name.endsWith('.csv')) {
      setFileName(file.name);
      onFile(file);
    }
  }, [onFile, onDragActive]);

  const handleChange = useCallback((e) => {
    const file = e.target.files[0];
    if (file) {
      setFileName(file.name);
      onFile(file);
    }
  }, [onFile]);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setIsDragOver(true);
    onDragActive(true);
  }, [onDragActive]);

  const handleDragLeave = useCallback(() => {
    setIsDragOver(false);
    onDragActive(false);
  }, [onDragActive]);

  const instructions = platform === 'instagram'
    ? 'Export from Instagram → Professional dashboard → Export data'
    : 'Export from TikTok → Creator tools → Analytics → Export';

  return (
    <div
      onClick={() => inputRef.current?.click()}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      className={`relative cursor-pointer rounded-2xl transition-all duration-300 ${
        isDragOver
          ? 'border-2 border-lime bg-lime/5 shadow-lime-glow'
          : 'border-2 border-dashed border-border-card hover:border-[#3A3A50] hover:bg-white/[0.02]'
      } p-10 flex flex-col items-center justify-center text-center group`}
      style={{ minHeight: 220 }}
    >
      <input ref={inputRef} type="file" accept=".csv" className="hidden" onChange={handleChange} />

      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-4 transition-all duration-300 ${
        isDragOver ? 'bg-lime/20' : 'bg-surface-2 group-hover:bg-[#1C1C2F]'
      }`}>
        {fileName ? (
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M5 13l4 4L19 7" stroke="#C8FF00" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        ) : (
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12" stroke={isDragOver ? '#C8FF00' : '#F5F0E8'} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" opacity={isDragOver ? '1' : '0.5'}/>
          </svg>
        )}
      </div>

      {fileName ? (
        <div>
          <p className="font-syne font-semibold text-lime text-sm mb-1">{fileName}</p>
          <p className="text-warm-white/40 text-xs">Click to change file</p>
        </div>
      ) : (
        <div>
          <p className="font-syne font-semibold text-warm-white text-sm mb-1">
            {isDragOver ? 'Drop it!' : 'Drag & drop or click to upload'}
          </p>
          <p className="text-warm-white/40 text-xs">.csv files only</p>
        </div>
      )}

      <div className="mt-5 pt-5 border-t border-border-card/50 w-full">
        <p className="text-warm-white/30 text-xs leading-relaxed">{instructions}</p>
      </div>
    </div>
  );
};

const ApiKeyInput = ({ apiKey, onChange }) => {
  const [show, setShow] = useState(false);
  const [local, setLocal] = useState(apiKey);
  const saved = apiKey && apiKey.startsWith('sk-ant-');

  return (
    <div className="bg-bg-card border border-border-card rounded-xl px-4 py-3 flex items-center gap-3">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" className="shrink-0 text-warm-white/30">
        <rect x="3" y="11" width="18" height="11" rx="2" stroke="currentColor" strokeWidth="1.8"/>
        <path d="M7 11V7a5 5 0 0 1 10 0v4" stroke="currentColor" strokeWidth="1.8"/>
      </svg>
      <input
        type={show ? 'text' : 'password'}
        placeholder="Claude API key (sk-ant-...)"
        value={local}
        onChange={(e) => setLocal(e.target.value)}
        onBlur={() => onChange(local)}
        className="flex-1 bg-transparent text-xs text-warm-white/70 placeholder-warm-white/20 outline-none font-mono"
      />
      {saved && (
        <span className="text-[10px] font-syne font-bold tracking-wider text-lime/70 uppercase">Saved</span>
      )}
      <button onClick={() => setShow(!show)} className="text-warm-white/30 hover:text-warm-white/60 transition-colors">
        {show ? (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24M1 1l22 22" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>
        ) : (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" stroke="currentColor" strokeWidth="1.8"/><circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.8"/></svg>
        )}
      </button>
    </div>
  );
};

const stagger = {
  container: { hidden: {}, visible: { transition: { staggerChildren: 0.1 } } },
  item: {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
  },
};

export default function Landing({ platform, setPlatform, onFileUpload, onSampleData, apiKey, onApiKeyChange, error, onErrorDismiss }) {
  const [dragActive, setDragActive] = useState(false);

  return (
    <div className="min-h-screen relative flex flex-col">
      <OrbBackground />
      <AnimatePresence>
        {error && <ErrorToast message={error} onDismiss={onErrorDismiss} />}
      </AnimatePresence>

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between px-6 md:px-10 py-5">
        <motion.div
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
          className="flex items-center gap-2.5"
        >
          <div className="w-7 h-7 rounded-lg bg-lime flex items-center justify-center">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M2 11L7 3l5 8H2z" fill="#0A0A0F"/>
            </svg>
          </div>
          <span className="font-syne font-bold text-warm-white text-[15px] tracking-tight">CreatorLens</span>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
          className="flex items-center gap-3"
        >
          <div className="hidden sm:block w-72">
            <ApiKeyInput apiKey={apiKey} onChange={onApiKeyChange} />
          </div>
          <span className="hidden sm:flex items-center gap-1.5 text-[11px] text-warm-white/25 font-dm">
            <span className="w-1.5 h-1.5 rounded-full bg-lime/60 animate-pulse" />
            Beta
          </span>
        </motion.div>
      </header>

      {/* Hero */}
      <main className="relative z-10 flex-1 flex flex-col items-center px-6 md:px-10 pt-12 pb-20">
        <motion.div
          variants={stagger.container}
          initial="hidden"
          animate="visible"
          className="w-full max-w-5xl"
        >
          {/* Badge */}
          <motion.div variants={stagger.item} className="flex justify-center mb-8">
            <span className="inline-flex items-center gap-2 border border-lime/20 bg-lime/5 text-lime text-[11px] font-syne font-bold tracking-[0.18em] uppercase px-4 py-2 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-lime animate-pulse" />
              AI Content Strategy
            </span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            variants={stagger.item}
            className="font-syne font-extrabold text-5xl md:text-7xl lg:text-[80px] leading-[0.95] tracking-tight text-center mb-6"
          >
            Know exactly what<br />
            <span className="text-gradient-lime">content to make</span> next.
          </motion.h1>

          <motion.p
            variants={stagger.item}
            className="text-warm-white/50 text-lg md:text-xl text-center max-w-xl mx-auto mb-12 font-dm font-light leading-relaxed"
          >
            Upload your analytics. Get a strategy that actually works — powered by real data, not guesswork.
          </motion.p>

          {/* Platform tabs */}
          <motion.div variants={stagger.item} className="flex justify-center mb-10">
            <div className="inline-flex items-center gap-1 bg-bg-card border border-border-card rounded-2xl p-1.5">
              <PlatformTab
                label="Instagram"
                icon={<InstagramIcon />}
                active={platform === 'instagram'}
                onClick={() => setPlatform('instagram')}
              />
              <PlatformTab
                label="TikTok"
                icon={<TikTokIcon />}
                active={platform === 'tiktok'}
                onClick={() => setPlatform('tiktok')}
              />
            </div>
          </motion.div>

          {/* Upload zone */}
          <motion.div variants={stagger.item} className="max-w-lg mx-auto mb-6">
            <UploadZone
              platform={platform}
              onFile={onFileUpload}
              active={dragActive}
              onDragActive={setDragActive}
            />
          </motion.div>

          {/* Sample data + mobile API key */}
          <motion.div variants={stagger.item} className="flex flex-col items-center gap-4">
            <button
              onClick={onSampleData}
              className="text-warm-white/40 hover:text-lime text-sm font-dm transition-colors duration-200 flex items-center gap-2 group"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" className="group-hover:rotate-12 transition-transform">
                <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Don't have a CSV? Try with 90-day sample data
            </button>

            <div className="sm:hidden w-full max-w-sm">
              <ApiKeyInput apiKey={apiKey} onChange={onApiKeyChange} />
            </div>
          </motion.div>
        </motion.div>

        {/* How it works */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="w-full max-w-3xl mt-24"
        >
          <p className="section-label text-center mb-10">How it works</p>
          <div className="grid grid-cols-3 gap-6 relative">
            {/* connector line */}
            <div className="absolute top-7 left-[calc(16.67%+16px)] right-[calc(16.67%+16px)] h-px bg-gradient-to-r from-transparent via-border-card to-transparent hidden md:block" />

            {[
              {
                n: '01',
                title: 'Upload CSV',
                desc: 'Export your analytics from Instagram or TikTok and drop the CSV file here.',
                icon: (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
                ),
              },
              {
                n: '02',
                title: 'AI Analysis',
                desc: 'Claude analyzes 90 days of performance data to find patterns you\'d never spot manually.',
                icon: (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2z" stroke="currentColor" strokeWidth="1.8"/><path d="M12 8v4l3 3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>
                ),
              },
              {
                n: '03',
                title: 'Get Strategy',
                desc: 'Receive hook ideas, content recommendations, and your exact best posting times.',
                icon: (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/><path d="M22 4L12 14.01l-3-3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
                ),
              },
            ].map((step, i) => (
              <div key={i} className="flex flex-col items-center text-center">
                <div className="relative w-14 h-14 bg-bg-card border border-border-card rounded-2xl flex items-center justify-center text-warm-white/60 mb-4 z-10">
                  {step.icon}
                  <span className="absolute -top-2 -right-2 w-5 h-5 bg-lime rounded-full text-bg-primary text-[9px] font-syne font-bold flex items-center justify-center">
                    {i + 1}
                  </span>
                </div>
                <h3 className="font-syne font-bold text-warm-white text-sm mb-2">{step.title}</h3>
                <p className="text-warm-white/35 text-xs leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-border-card/30 px-6 md:px-10 py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
        <p className="text-warm-white/20 text-xs font-dm">
          © 2025 CreatorLens — For creators who want data, not guesses.
        </p>
        <a
          href="https://anthropic.com"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 text-warm-white/20 hover:text-warm-white/40 transition-colors text-xs font-dm"
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.8"/><path d="M12 8v4l3 3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>
          Built with Claude API
        </a>
      </footer>
    </div>
  );
}
