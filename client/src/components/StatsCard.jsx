/**
 * KPI metric card displayed at the top of the Organizer Dashboard.
 */
export default function StatsCard({ icon, label, value, subtext, iconBg = '#eef2ff' }) {
  return (
    <div className="stat-card">
      <div className="stat-icon" style={{ background: iconBg }} aria-hidden="true">
        {icon}
      </div>
      <div>
        <div className="stat-label">{label}</div>
        <div className="stat-value">{value}</div>
        {subtext && <div className="stat-sub">{subtext}</div>}
      </div>
    </div>
  );
}
