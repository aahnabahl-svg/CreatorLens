import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { motion } from 'framer-motion';

const COLORS = ['#C8FF00', '#7C3AED', '#FF6B6B', '#38BDF8', '#F59E0B'];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#1C1C27] border border-border-card rounded-xl px-4 py-3 shadow-xl">
      <p className="text-warm-white font-syne font-bold text-sm mb-1">{label}</p>
      <p className="text-lime font-syne font-bold text-lg">{payload[0]?.value?.toFixed(2)}%</p>
      <p className="text-warm-white/30 text-xs font-dm">avg engagement rate</p>
      {payload[0]?.payload?.count !== undefined && (
        <p className="text-warm-white/25 text-xs font-dm mt-1">{payload[0].payload.count} posts</p>
      )}
    </div>
  );
};

export default function ContentTypeChart({ contentTypes }) {
  const data = Object.entries(contentTypes)
    .map(([type, stats], i) => ({
      type,
      er: parseFloat(stats.avgER.toFixed(3)),
      count: stats.count,
      colorIndex: i,
    }))
    .sort((a, b) => b.er - a.er);

  const maxER = Math.max(...data.map((d) => d.er));

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
      className="bg-bg-card border border-border-card rounded-2xl p-6"
    >
      <div className="mb-6">
        <p className="section-label mb-1">Content Breakdown</p>
        <h3 className="section-title text-lg">Engagement by content type</h3>
      </div>

      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data} layout="vertical" margin={{ top: 0, right: 20, left: 10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#2A2A35" horizontal={false} />
          <XAxis
            type="number"
            tick={{ fill: '#F5F0E8', opacity: 0.25, fontSize: 10, fontFamily: 'DM Sans' }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `${v.toFixed(1)}%`}
          />
          <YAxis
            type="category"
            dataKey="type"
            tick={{ fill: '#F5F0E8', opacity: 0.5, fontSize: 11, fontFamily: 'Syne', fontWeight: 600 }}
            axisLine={false}
            tickLine={false}
            width={70}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(200,255,0,0.04)' }} />
          <Bar dataKey="er" radius={[0, 6, 6, 0]} barSize={28}>
            {data.map((entry, index) => (
              <Cell key={index} fill={COLORS[entry.colorIndex % COLORS.length]} opacity={entry.er === maxER ? 1 : 0.5} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>

      {/* Legend */}
      <div className="mt-4 flex flex-wrap gap-3">
        {data.map((d, i) => (
          <div key={i} className="flex items-center gap-2 text-xs font-dm">
            <span className="w-2.5 h-2.5 rounded-sm" style={{ background: COLORS[d.colorIndex % COLORS.length] }} />
            <span className="text-warm-white/50">{d.type}</span>
            <span className="text-warm-white/30">· {d.count} posts</span>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
