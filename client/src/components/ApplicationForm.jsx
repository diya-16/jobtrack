import { useEffect, useState } from 'react';
import { STATUSES } from '../constants.js';

const today = () => new Date().toISOString().slice(0, 10);
const blank = () => ({ company: '', role: '', status: 'Applied', location: '', jobUrl: '', appliedDate: today(), notes: '', followUpDate: '' });

const fromApplication = (a) => ({
  company: a.company,
  role: a.role,
  status: a.status,
  location: a.location || '',
  jobUrl: a.jobUrl || '',
  appliedDate: a.appliedDate ? a.appliedDate.slice(0, 10) : today(),
  notes: a.notes || '',
  followUpDate: a.followUpDate ? a.followUpDate.slice(0, 10) : '',
});

export default function ApplicationForm({ editing, onSubmit, onCancel }) {
  const [values, setValues] = useState(blank());
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setValues(editing ? fromApplication(editing) : blank());
    setErrors({});
  }, [editing]);

  const set = (field) => (e) => setValues((v) => ({ ...v, [field]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    const clientErrors = {};
    if (!values.company.trim()) clientErrors.company = 'Company is required';
    if (!values.role.trim()) clientErrors.role = 'Role is required';
    setErrors(clientErrors);
    if (Object.keys(clientErrors).length) return;

    setSubmitting(true);
    try {
      await onSubmit(values);
      if (!editing) setValues(blank());
    } catch (err) {
      setErrors(err.fieldErrors && Object.keys(err.fieldErrors).length ? err.fieldErrors : { form: err.message });
    } finally {
      setSubmitting(false);
    }
  }

  const field = (name, label, input) => (
    <label className={errors[name] ? 'has-error' : ''}>
      {label}
      {input}
      {errors[name] && <small className="error">{errors[name]}</small>}
    </label>
  );

  return (
    <form className="card form" onSubmit={handleSubmit} noValidate>
      <h2>{editing ? 'Edit application' : 'Add application'}</h2>
      {errors.form && <p className="banner error">{errors.form}</p>}
      <div className="grid">
        {field('company', 'Company *', <input value={values.company} onChange={set('company')} maxLength={100} />)}
        {field('role', 'Role *', <input value={values.role} onChange={set('role')} maxLength={100} />)}
        {field(
          'status',
          'Status',
          <select value={values.status} onChange={set('status')}>
            {STATUSES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        )}
        {field('appliedDate', 'Applied on', <input type="date" value={values.appliedDate} onChange={set('appliedDate')} />)}
        {field('followUpDate', 'Follow-up date', <input type="date" value={values.followUpDate} onChange={set('followUpDate')} />)}
        {field('location', 'Location', <input value={values.location} onChange={set('location')} maxLength={100} />)}
        {field('jobUrl', 'Job URL', <input placeholder="https://…" value={values.jobUrl} onChange={set('jobUrl')} />)}
      </div>
      {field('notes', 'Notes', <textarea rows={3} maxLength={1000} value={values.notes} onChange={set('notes')} />)}
      <div className="actions">
        <button type="submit" disabled={submitting}>
          {submitting ? 'Saving…' : editing ? 'Update' : 'Add'}
        </button>
        {editing && (
          <button type="button" className="secondary" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
