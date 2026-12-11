import { STATUSES } from '../constants.js';

export default function StatsBar({ stats }) {
  if (!stats) return null;
  return (
    <section className="stats" aria-label="Application statistics">
      <div className="stat stat-total">
        <strong>{stats.total}</strong>
        <span>Total</span>
      </div>
      {STATUSES.map((s) => (
        <div key={s} className={`stat badge-${s}`}>
          <strong>{stats[s]}</strong>
          <span>{s}</span>
        </div>
      ))}
    </section>
  );
}
