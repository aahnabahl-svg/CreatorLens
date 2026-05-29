import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import MetricCard from './MetricCard';
import EngagementChart from './EngagementChart';
import ContentTypeChart from './ContentTypeChart';
import PostingHeatmap from './PostingHeatmap';
import AIInsights from './AIInsights';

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
    className="fixed top-5 right-5 z-50 max-w-sm bg-[#1C1010] border border-[#3A2A18] text-[#F59E0B] rounded-xl px-5 py-4 flex items-start gap-3 shadow-xl"
  >
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="shrink-0 mt-0.5">
      <path d="M12 9v4M12 16.5v.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" stroke="currentColor" strokeWidth="1.8"/>
    </svg>
    <p className="text-sm leading-snug flex-1">{message}</p>
    <button onClick={onDismiss} className="text-[#F59E0B]/50 hover:text-[#F59E0B] transition-colors ml-1">
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
    </button>
  </motion.div>
  );
};

const SectionHeader = ({ label, title, children }) => (
  <div className="flex items-end justify-between mb-6">
    <div>
      <p className="section-label mb-1">{label}</p>
      <h2 className="font-syne font-bold text-warm-white text-xl">{title}</h2>
    </div>
    {children}
  </div>
);

const Divider = () => <div className="h-px bg-border-card/50 my-12" />;

export default function Dashboard({ data, insights, platform, apiKey, onApiKeyChange, onReset, error, onErrorDismiss }) {
  const [apiKeyInput, setApiKeyInput] = useState(apiKey);
  const [showKeyInput, setShowKeyInput] = useState(false);

  const { posts, metrics, contentTypes, heatmapData, topPosts, dateRange } = data;

  const handleExport = () => {
    const printContent = document.getElementById('dashboard-content');
    if (!printContent) return;
    window.print();
  };

  const formatDateRange = () => {
    if (!dateRange?.start || !dateRange?.end) return '';
    return `${dateRange.start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} – ${dateRange.end.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
  };

  return (
    <div className="min-h-screen bg-bg-primary">
      <AnimatePresence>
        {error && <ErrorToast message={error} onDismiss={onErrorDismiss} />}
      </AnimatePresence>

      {/* Header */}
      <header className="sticky top-0 z-40 bg-bg-primary/90 backdrop-blur-md border-b border-border-card/50">
        <div className="max-w-6xl mx-auto px-6 md:px-8 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded-lg bg-lime flex items-center justify-center">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M2 11L7 3l5 8H2z" fill="#0A0A0F"/>
              </svg>
            </div>
            <span className="font-syne font-bold text-warm-white text-[15px] tracking-tight hidden sm:block">CreatorLens</span>
            <div className="w-px h-4 bg-border-card hidden sm:block" />
            <div className="flex items-center gap-2">
              <span className={`w-1.5 h-1.5 rounded-full ${platform === 'instagram' ? 'bg-[#E1306C]' : 'bg-[#FF0050]'}`} />
              <span className="text-warm-white/50 text-xs font-dm capitalize">{platform}</span>
              <span className="text-warm-white/20 text-xs font-dm">·</span>
              <span className="text-warm-white/30 text-xs font-dm">{formatDateRange()}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {!apiKey && (
              <div className="hidden md:block">
                {showKeyInput ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="password"
                      placeholder="sk-ant-..."
                      value={apiKeyInput}
                      onChange={(e) => setApiKeyInput(e.target.value)}
                      className="input-field text-xs w-52 py-2"
                    />
                    <button
                      onClick={() => { onApiKeyChange(apiKeyInput); setShowKeyInput(false); }}
                      className="btn-primary text-xs py-2 px-3"
                    >
                      Save
                    </button>
                  </div>
                ) : (
                  <button onClick={() => setShowKeyInput(true)} className="text-lime/60 hover:text-lime text-xs font-dm transition-colors flex items-center gap-1.5">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><rect x="3" y="11" width="18" height="11" rx="2" stroke="currentColor" strokeWidth="1.8"/><path d="M7 11V7a5 5 0 0 1 10 0v4" stroke="currentColor" strokeWidth="1.8"/></svg>
                    Add API key for real AI
                  </button>
                )}
              </div>
            )}
            <button onClick={onReset} className="btn-ghost text-xs py-2 px-4">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/><path d="M3 3v5h5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
              New analysis
            </button>
          </div>
        </div>
      </header>

      {/* Dashboard content */}
      <main id="dashboard-content" className="max-w-6xl mx-auto px-6 md:px-8 py-10">

        {/* Page title */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-10"
        >
          <div className="flex items-center gap-3 mb-3">
            <span className="lime-tag">
              {metrics.totalPosts} posts analyzed
            </span>
          </div>
          <h1 className="font-syne font-extrabold text-3xl md:text-4xl text-warm-white leading-tight">
            Your Content Strategy Report
          </h1>
          <p className="text-warm-white/35 font-dm mt-2 text-sm">
            Based on your last {metrics.totalPosts} posts · {formatDateRange()}
          </p>
        </motion.div>

        {/* Section A — Metrics */}
        <section className="mb-10">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <MetricCard
              label="Avg Engagement Rate"
              value={metrics.avgEngagementRate}
              suffix="%"
              trend={1.2}
              delay={0}
              highlight={true}
              icon={
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <path d="M22 12h-4l-3 9L9 3l-3 9H2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              }
            />
            <MetricCard
              label="Total Likes"
              value={metrics.totalLikes}
              delay={0.08}
              icon={
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" stroke="currentColor" strokeWidth="1.8"/>
                </svg>
              }
              subtext={`${metrics.totalComments.toLocaleString()} comments`}
            />
            <MetricCard
              label="Peak Posting Day"
              value={0}
              delay={0.16}
              icon={
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <rect x="3" y="4" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="1.8"/>
                  <path d="M16 2v4M8 2v4M3 10h18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
                </svg>
              }
              subtext={
                <span className="font-syne font-bold text-warm-white text-base -mt-1 block">
                  {metrics.peakDay}
                </span>
              }
            />
            <MetricCard
              label="Total Posts"
              value={metrics.totalPosts}
              delay={0.24}
              icon={
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <rect x="3" y="3" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.8"/>
                  <rect x="14" y="3" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.8"/>
                  <rect x="3" y="14" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.8"/>
                  <rect x="14" y="14" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.8"/>
                </svg>
              }
              subtext={`Best type: ${metrics.bestContentType}`}
            />
          </div>
        </section>

        <Divider />

        {/* Section B — Engagement Chart */}
        <section className="mb-8">
          <SectionHeader label="Performance" title="Engagement over time" />
          <EngagementChart posts={posts} />
        </section>

        <Divider />

        {/* Section C + D — Charts row */}
        <section className="mb-8">
          <SectionHeader label="Breakdown" title="Content & timing analysis" />
          <div className="grid md:grid-cols-2 gap-6">
            <ContentTypeChart contentTypes={contentTypes} />
            <PostingHeatmap heatmapData={heatmapData} />
          </div>
        </section>

        <Divider />

        {/* Section E — Top/Bottom Posts */}
        <section className="mb-8">
          <SectionHeader label="Post Performance" title="Your best & worst posts" />
          <div className="grid md:grid-cols-2 gap-6">
            {/* Top posts */}
            <div>
              <p className="text-xs font-syne font-bold text-warm-white/30 uppercase tracking-wider mb-3">Top performing</p>
              <div className="space-y-3">
                {topPosts.slice(0, 3).map((post, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.08 }}
                    className="flex items-center gap-4 bg-bg-card border border-border-card rounded-xl px-4 py-3.5 card-hover"
                  >
                    <div className="w-8 h-8 rounded-lg bg-lime/10 border border-lime/20 flex items-center justify-center shrink-0">
                      <span className="font-syne font-bold text-lime text-xs">{i + 1}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-warm-white text-xs font-dm font-medium truncate">
                        {post.caption || post.postType || 'Post'}
                      </p>
                      <p className="text-warm-white/30 text-[10px] font-dm mt-0.5">
                        {post.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} · {post.postType}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-syne font-bold text-lime text-sm">{post.engagementRate.toFixed(2)}%</p>
                      <p className="text-warm-white/25 text-[10px] font-dm">ER</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Bottom posts */}
            <div>
              <p className="text-xs font-syne font-bold text-warm-white/30 uppercase tracking-wider mb-3">Needs improvement</p>
              <div className="space-y-3">
                {data.bottomPosts.slice(0, 3).map((post, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: 12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.08 }}
                    className="flex items-center gap-4 bg-bg-card border border-border-card rounded-xl px-4 py-3.5 card-hover"
                  >
                    <div className="w-8 h-8 rounded-lg bg-coral/10 border border-coral/20 flex items-center justify-center shrink-0">
                      <span className="font-syne font-bold text-coral text-xs">{i + 1}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-warm-white text-xs font-dm font-medium truncate">
                        {post.caption || post.postType || 'Post'}
                      </p>
                      <p className="text-warm-white/30 text-[10px] font-dm mt-0.5">
                        {post.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} · {post.postType}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-syne font-bold text-coral text-sm">{post.engagementRate.toFixed(2)}%</p>
                      <p className="text-warm-white/25 text-[10px] font-dm">ER</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <Divider />

        {/* Section F — AI Insights */}
        <section className="mb-8">
          <SectionHeader
            label="AI Strategy"
            title="Your personalized content strategy"
          >
            <span className="lime-tag flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-lime animate-pulse" />
              Powered by Claude
            </span>
          </SectionHeader>
          <AIInsights insights={insights} />
        </section>

        <Divider />

        {/* Section G — Export */}
        <section className="pb-12">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6 bg-bg-card border border-border-card rounded-2xl p-8">
            <div>
              <h3 className="font-syne font-bold text-warm-white text-lg mb-1">Save your strategy</h3>
              <p className="text-warm-white/35 text-sm font-dm">Export as PDF or start fresh with a new account.</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={handleExport}
                className="btn-primary"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                Download Strategy
              </button>
              <button onClick={onReset} className="btn-ghost">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                  <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
                  <path d="M3 3v5h5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                Analyze another
              </button>
            </div>
          </div>

          {/* Footer */}
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-warm-white/20 text-xs font-dm">
            <span>© 2025 CreatorLens</span>
            <a href="https://anthropic.com" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 hover:text-warm-white/40 transition-colors">
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.8"/><path d="M12 8v4l3 3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>
              Built with Claude API · Anthropic
            </a>
          </div>
        </section>
      </main>
    </div>
  );
}
