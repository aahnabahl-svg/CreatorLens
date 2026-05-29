import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceDot, Area, AreaChart,
} from 'recharts';
import { motion } from 'framer-motion';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#1C1C27] border border-border-card rounded-xl px-4 py-3 shadow-xl">
      <p className="text-warm-white/40 text-xs font-dm mb-1">{label}</p>
      <p className="text-lime font-syne font-bold text-lg">{payload[0]?.value?.toFixed(2)}%</p>
      <p className="text-warm-white/30 text-xs font-dm">engagement rate</p>
    </div>
  );
};

export default function EngagementChart({ posts }) {
  const data = posts.map((p, i) => ({
    name: p.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    er: parseFloat(p.engagementRate.toFixed(3)),
    index: i,
  }));

  // Thin the data for readability — show every Nth point
  const step = Math.max(1, Math.floor(data.length / 45));
  const thinned = data.filter((_, i) => i % step === 0);

  const maxPoint = thinned.reduce((best, d) => d.er > best.er ? d : best, thinned[0]);
  const minPoint = thinned.reduce((best, d) => d.er < best.er ? d : best, thinned[0]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="bg-bg-card border border-border-card rounded-2xl p-6"
    >
      <div className="flex items-center justify-between mb-6">
        <div>
          <p className="section-label mb-1">Engagement Over Time</p>
          <h3 className="section-title text-lg">Engagement rate per post</h3>
        </div>
        <div className="flex items-center gap-4 text-xs font-dm text-warm-white/40">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-0.5 bg-lime inline-block rounded" />
            Engagement %
          </span>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={280}>
        <AreaChart data={thinned} margin={{ top: 16, right: 4, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="limeGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#C8FF00" stopOpacity={0.15} />
              <stop offset="95%" stopColor="#C8FF00" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#2A2A35" vertical={false} />
          <XAxis
            dataKey="name"
            tick={{ fill: '#F5F0E8', opacity: 0.25, fontSize: 10, fontFamily: 'DM Sans' }}
            axisLine={false}
            tickLine={false}
            interval={Math.floor(thinned.length / 6)}
          />
          <YAxis
            tick={{ fill: '#F5F0E8', opacity: 0.25, fontSize: 10, fontFamily: 'DM Sans' }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `${v.toFixed(1)}%`}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#C8FF00', strokeWidth: 1, strokeDasharray: '4 4', strokeOpacity: 0.4 }} />
          <Area
            type="monotoneX"
            dataKey="er"
            stroke="#C8FF00"
            strokeWidth={2}
            fill="url(#limeGrad)"
            dot={false}
            activeDot={{ r: 5, fill: '#C8FF00', stroke: '#0A0A0F', strokeWidth: 2 }}
          />
          {maxPoint && (
            <ReferenceDot
              x={maxPoint.name}
              y={maxPoint.er}
              r={5}
              fill="#C8FF00"
              stroke="#0A0A0F"
              strokeWidth={2}
              label={{ value: `Peak ${maxPoint.er.toFixed(1)}%`, position: 'top', fill: '#C8FF00', fontSize: 10, fontFamily: 'Syne', fontWeight: 700 }}
            />
          )}
          {minPoint && (
            <ReferenceDot
              x={minPoint.name}
              y={minPoint.er}
              r={5}
              fill="#FF6B6B"
              stroke="#0A0A0F"
              strokeWidth={2}
              label={{ value: `Low ${minPoint.er.toFixed(1)}%`, position: 'bottom', fill: '#FF6B6B', fontSize: 10, fontFamily: 'Syne', fontWeight: 700 }}
            />
          )}
        </AreaChart>
      </ResponsiveContainer>
    </motion.div>
  );
}
