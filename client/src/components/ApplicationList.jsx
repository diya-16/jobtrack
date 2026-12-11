import { STATUSES } from '../constants.js';

const formatDate = (iso) => (iso ? new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : '—');

export default function ApplicationList({ applications, loading, onStatusChange, onEdit, onDelete }) {
  if (loading) return <p className="muted">Loading…</p>;
  if (!applications.length) return <p className="muted empty">No applications found. Add your first one above.</p>;

  return (
    <ul className="list">
      {applications.map((a) => (
        <li key={a._id} className="card item">
          <div className="item-main">
            <h3>
              {a.role} <span className="muted">@ {a.company}</span>
            </h3>
            <p className="muted">
              {formatDate(a.appliedDate)}
              {a.location && ` · ${a.location}`}
              {a.followUpDate && ` · Follow up: ${formatDate(a.followUpDate)}`}
              {a.jobUrl && (
                <>
                  {' · '}
                  <a href={a.jobUrl} target="_blank" rel="noreferrer noopener">
                    Posting
                  </a>
                </>
              )}
            </p>
            {a.notes && <p className="notes">{a.notes}</p>}
          </div>
          <div className="item-side">
            <select
              className={`badge-${a.status}`}
              value={a.status}
              onChange={(e) => onStatusChange(a, e.target.value)}
              aria-label={`Status for ${a.role} at ${a.company}`}
            >
              {STATUSES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
            <button className="secondary" onClick={() => onEdit(a)}>
              Edit
            </button>
            <button className="danger" onClick={() => onDelete(a)}>
              Delete
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
