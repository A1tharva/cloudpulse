const Incident = require('../models/Incident');
const asyncHandler = require('../utils/asyncHandler');

const allowedFields = ['title', 'service', 'description', 'severity', 'status', 'owner'];

const regexSpecialCharacters = new Set(['\\', '^', '$', '.', '*', '+', '?', '(', ')', '[', ']', '{', '}', '|']);

function escapeRegExp(value) {
  return Array.from(value, (character) =>
    regexSpecialCharacters.has(character) ? `\\${character}` : character
  ).join('');
}

function pickFields(body = {}) {
  return Object.fromEntries(
    allowedFields
      .filter((field) => body[field] !== undefined)
      .map((field) => [field, body[field]])
  );
}

exports.list = asyncHandler(async (req, res) => {
  const { status, severity, q } = req.query;
  const filter = {};

  if (['open', 'investigating', 'resolved'].includes(status)) {
    filter.status = status;
  }
  if (['low', 'medium', 'high', 'critical'].includes(severity)) {
    filter.severity = severity;
  }
  if (q?.trim()) {
    const escapedQuery = escapeRegExp(q.trim().slice(0, 80));
    filter.$or = ['title', 'service', 'owner'].map((field) => ({
      [field]: new RegExp(escapedQuery, 'i')
    }));
  }

  const data = await Incident.find(filter).sort({ updatedAt: -1 }).lean();
  res.json({ data, count: data.length });
});

exports.create = asyncHandler(async (req, res) => {
  const data = await Incident.create(pickFields(req.body));
  res.status(201).json({ data });
});

exports.update = asyncHandler(async (req, res) => {
  const data = await Incident.findByIdAndUpdate(
    req.params.id,
    { ...pickFields(req.body), updatedAt: new Date() },
    { new: true, runValidators: true }
  );

  if (!data) return res.status(404).json({ error: 'Incident not found' });
  return res.json({ data });
});

exports.remove = asyncHandler(async (req, res) => {
  const data = await Incident.findByIdAndDelete(req.params.id);
  if (!data) return res.status(404).json({ error: 'Incident not found' });
  return res.status(204).end();
});
