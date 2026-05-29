import { useMemo } from 'react';
import { motion } from 'framer-motion';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const HOUR_LABELS = ['12a', '', '', '3a', '', '', '6a', '', '', '9a', '', '', '12p', '', '', '3p', '', '', '6p', '', '', '9p', '', ''];

const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

export default function PostingHeatmap({ heatmapData }) {
  const maxVal = useMemo(() => {
    const vals = heatmapData.map((d) => d.value).filter((v) => v > 0);
    return vals.length ? Math.max(...vals) : 1;
  }, [heatmapData]);

  const topSlots = useMemo(() => {
    return [...heatmapData]
      .filter((d) => d.value > 0)
      .sort((a, b) => b.value - a.value)
      .slice(0, 3);
  }, [heatmapData]);

  const isTopSlot = (day, hour) =>
    topSlots.some((s) => s.day === day && s.hour === hour);

  const getCellColor = (value, isTop) => {
    if (value === 0) return 'rgba(42, 42, 53, 0.4)';
    const t = clamp(value / maxVal, 0, 1);
    if (isTop) return `rgba(200, 255, 0, ${lerp(0.4, 0.9, t)})`;
    return `rgba(124, 58, 237, ${lerp(0.15, 0.6, t)})`;
  };

  const hasData = heatmapData.some((d) => d.value > 0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.35 }}
      className="bg-bg-card border border-border-card rounded-2xl p-6"
    >
      <div className="flex items-start justify-between mb-6">
        <div>
          <p className="section-label mb-1">Posting Heatmap</p>
          <h3 className="section-title text-lg">Best times to post</h3>
        </div>
        <div className="flex items-center gap-3 text-xs font-dm">
          <span className="flex items-center gap-1.5 text-warm-white/40">
            <span className="w-2.5 h-2.5 rounded-sm" style={{ background: 'rgba(200,255,0,0.7)' }} />
            Top slots
          </span>
          <span className="flex items-center gap-1.5 text-warm-white/40">
            <span className="w-2.5 h-2.5 rounded-sm" style={{ background: 'rgba(124,58,237,0.5)' }} />
            Good
          </span>
          <span className="flex items-center gap-1.5 text-warm-white/25">
            <span className="w-2.5 h-2.5 rounded-sm bg-border-card" />
            No data
          </span>
        </div>
      </div>

      {!hasData ? (
        <div className="flex items-center justify-center h-40 text-warm-white/25 text-sm font-dm text-center">
          <div>
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" className="mx-auto mb-3 opacity-30">
              <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.5"/>
              <path d="M12 8v4l3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
            <p>Timestamp data not available in this CSV.</p>
            <p className="text-warm-white/15 text-xs mt-1">Export with timestamps to see this heatmap.</p>
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <div style={{ minWidth: 580 }}>
            {/* Hour labels */}
            <div className="flex mb-1 ml-12">
              {HOUR_LABELS.map((label, h) => (
                <div key={h} className="flex-1 text-center text-[9px] text-warm-white/25 font-dm">
                  {label}
                </div>
              ))}
            </div>

            {/* Grid rows */}
            {DAYS.map((day, d) => (
              <div key={d} className="flex items-center mb-1 gap-0.5">
                <div className="w-11 text-right text-[10px] text-warm-white/30 font-syne font-semibold pr-2 shrink-0">
                  {day}
                </div>
                {Array.from({ length: 24 }, (_, h) => {
                  const cell = heatmapData.find((c) => c.day === d && c.hour === h);
                  const val = cell?.value ?? 0;
                  const isTop = isTopSlot(d, h);
                  const color = getCellColor(val, isTop);

                  return (
                    <div
                      key={h}
                      className="flex-1 rounded-sm relative group cursor-default"
                      style={{ height: 22, background: color, transition: 'all 0.15s' }}
                    >
                      {/* Tooltip */}
                      {val > 0 && (
                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2.5 py-1.5 bg-[#1C1C27] border border-border-card rounded-lg text-[10px] font-dm text-warm-white whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20 shadow-xl">
                          <span className="font-bold text-lime">{val.toFixed(2)}%</span>
                          <span className="text-warm-white/40 ml-1">ER</span>
                          <br />
                          <span className="text-warm-white/40">{day} {h}:00{isTop ? ' ★ Top slot' : ''}</span>
                        </div>
                      )}
                      {isTop && val > 0 && (
                        <div className="absolute inset-0 rounded-sm ring-1 ring-lime/70 pointer-events-none" />
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Top slots summary */}
      {hasData && topSlots.length > 0 && (
        <div className="mt-6 pt-5 border-t border-border-card/50">
          <p className="text-warm-white/30 text-xs font-dm mb-3 uppercase tracking-wider font-semibold">Top 3 time slots</p>
          <div className="flex flex-wrap gap-2">
            {topSlots.map((s, i) => (
              <div key={i} className="flex items-center gap-2 bg-lime/8 border border-lime/20 rounded-lg px-3 py-2">
                <span className="text-lime font-syne font-bold text-xs">{i + 1}</span>
                <span className="text-warm-white text-xs font-dm">
                  {DAYS[s.day]} {s.hour}:00 — {s.value.toFixed(2)}% ER
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
}
