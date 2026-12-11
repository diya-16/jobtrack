import { useCallback, useEffect, useState } from 'react';
import { api } from './api/client.js';
import ApplicationForm from './components/ApplicationForm.jsx';
import ApplicationList from './components/ApplicationList.jsx';
import Filters from './components/Filters.jsx';
import StatsBar from './components/StatsBar.jsx';

export default function App() {
  const [applications, setApplications] = useState([]);
  const [stats, setStats] = useState(null);
  const [status, setStatus] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Debounce search so we don't hit the API on every keystroke.
  useEffect(() => {
    const t = setTimeout(() => setSearch(searchInput.trim()), 300);
    return () => clearTimeout(t);
  }, [searchInput]);

  const load = useCallback(async () => {
    try {
      const [list, s] = await Promise.all([api.list({ status, search }), api.stats()]);
      setApplications(list);
      setStats(s);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [status, search]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleSubmit(values) {
    if (editing) await api.update(editing._id, values);
    else await api.create(values);
    setEditing(null);
    await load();
  }

  async function handleStatusChange(application, newStatus) {
    try {
      await api.update(application._id, { status: newStatus });
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(application) {
    if (!window.confirm(`Delete "${application.role}" at ${application.company}?`)) return;
    try {
      await api.remove(application._id);
      if (editing?._id === application._id) setEditing(null);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="container">
      <header>
        <h1>JobTrack</h1>
        <p className="muted">Keep every job application, status and note in one place.</p>
      </header>

      {error && <p className="banner error">{error}</p>}
      <StatsBar stats={stats} />
      <ApplicationForm editing={editing} onSubmit={handleSubmit} onCancel={() => setEditing(null)} />
      <Filters search={searchInput} onSearch={setSearchInput} status={status} onStatus={setStatus} />
      <ApplicationList
        applications={applications}
        loading={loading}
        onStatusChange={handleStatusChange}
        onEdit={(a) => {
          setEditing(a);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onDelete={handleDelete}
      />
    </main>
  );
}
