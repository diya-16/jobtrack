import Application, { STATUSES } from '../models/Application.js';
import { ApiError, asyncHandler } from '../utils/ApiError.js';

// Whitelist body fields so clients cannot set _id, createdAt, etc.
const FIELDS = ['company', 'role', 'status', 'location', 'jobUrl', 'appliedDate', 'notes', 'followUpDate'];
const pick = (body = {}) =>
  Object.fromEntries(FIELDS.filter((key) => body[key] !== undefined).map((key) => [key, body[key]]));

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const listApplications = asyncHandler(async (req, res) => {
  const { status, search } = req.query;
  const filter = {};

  if (status) {
    if (!STATUSES.includes(status)) throw new ApiError(400, `Invalid status filter: ${status}`);
    filter.status = status;
  }
  if (search && typeof search === 'string') {
    const pattern = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ company: pattern }, { role: pattern }];
  }

  const applications = await Application.find(filter).sort({ appliedDate: -1, createdAt: -1 });
  res.json(applications);
});

export const getStats = asyncHandler(async (_req, res) => {
  const rows = await Application.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]);
  const stats = Object.fromEntries(STATUSES.map((s) => [s, 0]));
  rows.forEach(({ _id, count }) => (stats[_id] = count));
  stats.total = Object.values(stats).reduce((a, b) => a + b, 0);
  res.json(stats);
});

export const getApplication = asyncHandler(async (req, res) => {
  const application = await Application.findById(req.params.id);
  if (!application) throw new ApiError(404, 'Application not found');
  res.json(application);
});

export const createApplication = asyncHandler(async (req, res) => {
  const application = await Application.create(pick(req.body));
  res.status(201).json(application);
});

export const updateApplication = asyncHandler(async (req, res) => {
  const application = await Application.findByIdAndUpdate(req.params.id, pick(req.body), {
    new: true,
    runValidators: true,
  });
  if (!application) throw new ApiError(404, 'Application not found');
  res.json(application);
});

export const deleteApplication = asyncHandler(async (req, res) => {
  const application = await Application.findByIdAndDelete(req.params.id);
  if (!application) throw new ApiError(404, 'Application not found');
  res.status(204).end();
});
