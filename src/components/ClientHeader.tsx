import { monthLabel, type MonthlyReport } from '../lib/portal';

export default function ClientHeader({ client, latest, title }: { client: { name: string; website: string }; latest?: MonthlyReport; title?: string }) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 14, marginBottom: 22 }}>
      <div>
        <div className="muted small">{title || 'Welcome back'}</div>
        <h1 style={{ fontSize: 28, marginTop: 4 }}>{client.name} · {client.website.replace(/^https?:\/\//, '').replace(/\/$/, '')}</h1>
      </div>
      {latest && (
        <div className="card small muted" style={{ padding: '10px 14px' }}>
          Latest report: <b style={{ color: 'var(--ink)' }}>{monthLabel(latest.month)}</b> · uploaded {new Date(latest.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
        </div>
      )}
    </div>
  );
}

export function NoClient() {
  return <div className="card"><h1 style={{ fontSize: 22 }}>No client yet</h1><p className="muted">Add a client in the team panel first.</p></div>;
}
