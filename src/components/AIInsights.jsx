import { useState } from 'react';
import { motion } from 'framer-motion';

const stagger = {
  container: { hidden: {}, visible: { transition: { staggerChildren: 0.1 } } },
  item: {
    hidden: { opacity: 0, y: 16 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } },
  },
};

const CopyButton = ({ text }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <button
      onClick={handleCopy}
      className={`flex items-center gap-1.5 text-[10px] font-syne font-bold tracking-wider uppercase px-3 py-1.5 rounded-lg transition-all duration-200 ${
        copied
          ? 'bg-lime/20 text-lime'
          : 'bg-surface-2 text-warm-white/40 hover:text-warm-white hover:bg-[#1C1C2F]'
      }`}
    >
      {copied ? (
        <>
          <svg width="11" height="11" viewBox="0 0 12 12" fill="none"><path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
          Copied
        </>
      ) : (
        <>
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none"><rect x="9" y="9" width="13" height="13" rx="2" stroke="currentColor" strokeWidth="1.8"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" stroke="currentColor" strokeWidth="1.8"/></svg>
          Copy
        </>
      )}
    </button>
  );
};

const HookCard = ({ hook, index }) => (
  <motion.div variants={stagger.item} className="insight-card group">
    <div className="flex items-start justify-between gap-3 mb-3">
      <span className="lime-tag">Hook {index + 1}</span>
      <CopyButton text={hook} />
    </div>
    <p className="text-warm-white font-dm text-sm leading-relaxed">{hook}</p>
  </motion.div>
);

const RecommendationCard = ({ rec, index }) => {
  const colors = ['#C8FF00', '#7C3AED', '#FF6B6B'];
  const color = colors[index % colors.length];

  return (
    <motion.div variants={stagger.item} className="insight-card group" style={{ borderColor: `${color}18` }}>
      <div className="flex items-center gap-2 mb-4">
        <span
          className="text-[10px] font-syne font-bold tracking-widest uppercase px-2.5 py-1 rounded-full"
          style={{ background: `${color}18`, color }}
        >
          {rec.format}
        </span>
        <span className="text-warm-white/20 text-xs">·</span>
        <span className="text-warm-white/30 text-xs font-dm">Idea {index + 1}</span>
      </div>
      <h4 className="font-syne font-bold text-warm-white text-sm mb-2">{rec.topic}</h4>
      <p className="text-warm-white/45 text-xs font-dm leading-relaxed">{rec.angle}</p>
    </motion.div>
  );
};

const FallbackBanner = () => (
  <motion.div
    initial={{ opacity: 0, y: -8 }}
    animate={{ opacity: 1, y: 0 }}
    className="mb-6 flex items-center gap-3 bg-[#1C1510] border border-[#3A2A18] rounded-xl px-5 py-3.5"
  >
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="text-[#F59E0B] shrink-0">
      <path d="M12 9v4M12 16.5v.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" stroke="currentColor" strokeWidth="1.8"/>
    </svg>
    <p className="text-[#F59E0B]/80 text-xs font-dm">
      Showing pre-generated insights — add your Claude API key in the header for real AI analysis based on your actual data.
    </p>
  </motion.div>
);

export default function AIInsights({ insights }) {
  if (!insights) return null;

  const { hooks, contentRecommendations, engagementDiagnosis, postingStrategy, bigInsight, isFallback } = insights;

  const shareInsights = () => {
    const text = `CreatorLens AI Insights\n\nTop Hooks:\n${hooks.join('\n')}\n\nBig Insight:\n${bigInsight}\n\nPosting Strategy:\n${postingStrategy}`;
    navigator.clipboard.writeText(text);
  };

  return (
    <div>
      {isFallback && <FallbackBanner />}

      {/* Big Insight — featured callout */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="relative mb-8 rounded-2xl overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, rgba(200,255,0,0.06) 0%, rgba(124,58,237,0.06) 100%)',
          border: '1px solid rgba(200,255,0,0.2)',
        }}
      >
        <div className="absolute top-0 left-0 w-1 h-full bg-lime rounded-l-2xl" />
        <div className="px-8 py-6">
          <div className="flex items-center gap-2 mb-4">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="text-lime">
              <path d="M12 2a7 7 0 0 1 7 7c0 4-3 7-7 9-4-2-7-5-7-9a7 7 0 0 1 7-7z" stroke="currentColor" strokeWidth="1.8"/>
              <path d="M12 9v4M12 15v.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
            </svg>
            <span className="lime-tag">One Big Insight</span>
          </div>
          <p className="font-syne font-semibold text-warm-white text-base md:text-lg leading-relaxed">
            "{bigInsight}"
          </p>
        </div>
      </motion.div>

      {/* Two-column layout: Hooks + Engagement Diagnosis */}
      <div className="grid md:grid-cols-2 gap-6 mb-8">
        {/* Hooks */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="section-label mb-0.5">Content Hooks</p>
              <h3 className="section-title text-base">Use these verbatim</h3>
            </div>
          </div>
          <motion.div variants={stagger.container} initial="hidden" animate="visible" className="space-y-3">
            {hooks.map((hook, i) => <HookCard key={i} hook={hook} index={i} />)}
          </motion.div>
        </div>

        {/* Diagnosis + Posting Strategy */}
        <div className="space-y-4">
          {/* Engagement Diagnosis */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
          >
            <p className="section-label mb-1">Engagement Diagnosis</p>
            <h3 className="section-title text-base mb-4">Why your numbers vary</h3>
            <div className="bg-bg-card border border-border-card rounded-2xl p-5">
              <div className="flex gap-3">
                <div className="w-0.5 shrink-0 bg-purple-accent/60 rounded-full" />
                <p className="text-warm-white/70 text-sm font-dm leading-relaxed">{engagementDiagnosis}</p>
              </div>
            </div>
          </motion.div>

          {/* Posting Strategy */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.3 }}
          >
            <p className="section-label mb-1">Posting Strategy</p>
            <h3 className="section-title text-base mb-4">Based on your data</h3>
            <div className="bg-bg-card border border-border-card rounded-2xl p-5">
              <div className="flex gap-3">
                <div className="w-0.5 shrink-0 bg-lime/60 rounded-full" />
                <p className="text-warm-white/70 text-sm font-dm leading-relaxed">{postingStrategy}</p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Content Recommendations */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="section-label mb-0.5">Content Recommendations</p>
            <h3 className="section-title text-base">3 ideas for next week</h3>
          </div>
        </div>
        <motion.div
          variants={stagger.container}
          initial="hidden"
          animate="visible"
          className="grid md:grid-cols-3 gap-4"
        >
          {(contentRecommendations || []).slice(0, 3).map((rec, i) => (
            <RecommendationCard key={i} rec={rec} index={i} />
          ))}
        </motion.div>
      </div>

      {/* Share button */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="flex justify-center"
      >
        <button
          onClick={shareInsights}
          className="btn-ghost text-sm"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
            <circle cx="18" cy="5" r="3" stroke="currentColor" strokeWidth="1.8"/>
            <circle cx="6" cy="12" r="3" stroke="currentColor" strokeWidth="1.8"/>
            <circle cx="18" cy="19" r="3" stroke="currentColor" strokeWidth="1.8"/>
            <path d="M8.59 13.51l6.83 3.98M15.41 6.51L8.59 10.49" stroke="currentColor" strokeWidth="1.8"/>
          </svg>
          Copy all insights to clipboard
        </button>
      </motion.div>
    </div>
  );
}
