import { STATUSES } from '../constants.js';

export default function Filters({ search, onSearch, status, onStatus }) {
  return (
    <div className="filters">
      <input
        type="search"
        placeholder="Search company or role…"
        value={search}
        onChange={(e) => onSearch(e.target.value)}
        aria-label="Search applications"
      />
      <select value={status} onChange={(e) => onStatus(e.target.value)} aria-label="Filter by status">
        <option value="">All statuses</option>
        {STATUSES.map((s) => (
          <option key={s}>{s}</option>
        ))}
      </select>
    </div>
  );
}
