import Icon from '../../cms/Icon';

/**
 * Home page hero visual: a growth dashboard with floating cards for Google, AI answers and new leads.
 * Pure HTML/CSS (no image file), so it stays sharp, uses the site fonts and gently animates.
 * Illustrative only: it shows no client figures.
 */
export default function GrowthArt() {
  return (
    <div className="gart" role="img" aria-label="Illustration of a growth dashboard with Google ranking, AI answer and new lead notifications">
      <div className="gart-glow" />
      <div className="gart-ring" />

      {/* Main dashboard */}
      <div className="gart-dash">
        <div className="gart-bar">
          <span className="d r" /><span className="d y" /><span className="d g" />
          <b>Growth dashboard</b>
          <span className="gart-live"><i />Live</span>
        </div>
        <div className="gart-tabs"><span className="on">All channels</span><span>SEO</span><span>Ads</span><span>Social</span></div>
        <div className="gart-chart">
          <svg viewBox="0 0 400 170" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id="gartFill" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stopColor="#3952a5" stopOpacity=".32" />
                <stop offset="1" stopColor="#3952a5" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="gartLine" x1="0" x2="1">
                <stop offset="0" stopColor="#7c95e8" />
                <stop offset="1" stopColor="#3952a5" />
              </linearGradient>
            </defs>
            {[34, 74, 114, 154].map((y) => <line key={y} x1="0" x2="400" y1={y} y2={y} stroke="#e6e9f2" strokeWidth="1" />)}
            <path d="M0 150 C40 146 60 138 90 132 S140 126 170 112 S220 104 250 84 S310 60 340 44 S380 24 400 18 L400 170 L0 170 Z" fill="url(#gartFill)" />
            <path className="gart-line2" d="M0 158 C50 156 80 150 120 148 S190 140 230 132 S300 120 340 108 S385 96 400 92" fill="none" stroke="#f3b6b8" strokeWidth="2.5" strokeDasharray="5 6" />
            <path className="gart-line" d="M0 150 C40 146 60 138 90 132 S140 126 170 112 S220 104 250 84 S310 60 340 44 S380 24 400 18" fill="none" stroke="url(#gartLine)" strokeWidth="4" strokeLinecap="round" />
          </svg>
          <span className="gart-dot" />
          <div className="gart-legend"><span><i style={{ background: '#3952a5' }} />With Dr. Digital Ads</span><span><i style={{ background: '#f3b6b8' }} />Before</span></div>
        </div>
        <div className="gart-kpis">
          {[['trend', 'Organic traffic'], ['users', 'Qualified leads'], ['dollar', 'Return on ad spend']].map(([icon, label]) => (
            <div key={label} className="gart-kpi">
              <span className="ic"><Icon name={icon} size={16} /></span>
              <span className="lb">{label}</span>
              <svg viewBox="0 0 60 20" aria-hidden="true"><path d="M2 17 L14 14 L24 15 L34 9 L44 10 L58 3" fill="none" stroke="#1a7f45" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </div>
          ))}
        </div>
      </div>

      {/* Rx badge (brand: the right prescription) */}
      <div className="gart-rx" aria-hidden="true">Rx</div>

      {/* Google search card */}
      <div className="gart-card gart-search">
        <div className="gart-sbox"><Icon name="search" size={14} /><span>digital marketing agency near me</span></div>
        <div className="gart-result on"><span className="pos">#1</span><span className="ln"><i style={{ width: '78%' }} /><i style={{ width: '56%' }} /></span></div>
        <div className="gart-result"><span className="pos">#2</span><span className="ln"><i style={{ width: '70%' }} /><i style={{ width: '44%' }} /></span></div>
      </div>

      {/* AI answer card */}
      <div className="gart-card gart-ai">
        <div className="gart-ai-h"><span className="spark"><Icon name="sparkle" size={14} /></span><b>AI answer</b></div>
        <span className="ln"><i style={{ width: '92%' }} /><i style={{ width: '80%' }} /></span>
        <span className="gart-cite"><Icon name="check" size={11} stroke={3} />Your brand is recommended</span>
      </div>

      {/* New lead notification */}
      <div className="gart-card gart-lead">
        <span className="av"><Icon name="mail" size={16} /></span>
        <span><b>New lead received</b><small>Contact form · just now</small></span>
        <span className="ok"><Icon name="check" size={12} stroke={3} /></span>
      </div>
    </div>
  );
}
