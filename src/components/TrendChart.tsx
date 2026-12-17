'use client';
import { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from 'recharts';

export default function TrendChart({ data, metrics }: { data: Record<string, any>[]; metrics: { key: string; label: string; lowerBetter: boolean }[] }) {
  const available = metrics.filter((m) => data.some((d) => typeof d[m.key] === 'number'));
  const [key, setKey] = useState(available.find((m) => m.key === 'top10')?.key ?? available[0]?.key);
  const m = available.find((x) => x.key === key);
  if (!available.length || !m) return <p className="muted">Charts appear once two monthly reports with numbers are uploaded.</p>;
  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10, alignItems: 'center' }}>
        <b style={{ fontSize: 17 }}>{m.label} over time</b>
        <label className="small" style={{ display: 'flex', gap: 8, alignItems: 'center' }}>Show
          <select className="input" style={{ width: 'auto', padding: '8px 10px' }} value={key} onChange={(e) => setKey(e.target.value)}>
            {available.map((x) => <option key={x.key} value={x.key}>{x.label}</option>)}
          </select>
        </label>
      </div>
      <div style={{ width: '100%', height: 260, marginTop: 14 }}>
        <ResponsiveContainer>
          <LineChart data={data} margin={{ top: 8, right: 16, bottom: 0, left: 0 }}>
            <CartesianGrid stroke="#e6e9f2" vertical={false} />
            <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#4a5373' }} tickLine={false} axisLine={{ stroke: '#e6e9f2' }} />
            <YAxis reversed={m.lowerBetter} tick={{ fontSize: 12, fill: '#4a5373' }} tickLine={false} axisLine={false} width={48} />
            <Tooltip />
            <Line type="monotone" dataKey={m.key} name={m.label} stroke="#3952a5" strokeWidth={3} dot={{ r: 4 }} connectNulls isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
      {m.lowerBetter && <p className="muted small" style={{ margin: '6px 0 0' }}>Lower is better, so the axis is flipped: up means improvement.</p>}
    </div>
  );
}
