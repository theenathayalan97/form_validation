import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

const FIELDS = ['name', 'place', 'city', 'description'];
const REQUIRED = ['name', 'place', 'city'];

// Picks known fields from the body. With `partial`, only fields present are returned.
function validate(body, { partial = false } = {}) {
  const values = {};
  for (const field of FIELDS) {
    if (body?.[field] !== undefined) values[field] = String(body[field]).trim();
    else if (!partial) values[field] = '';
  }
  const missing = REQUIRED.filter((f) => (partial ? values[f] === '' : !values[f]));
  return { values, error: missing.length ? `${missing.join(', ')} required` : null };
}

// Each user only sees and edits their own profiles.
const ownProfile = (req) => {
  const p = db.findById('profiles', req.params.id);
  return p && p.userId === req.user.id ? p : null;
};

// GET /api/profiles
router.get('/', (req, res) => {
  res.json(db.findAll('profiles', (p) => p.userId === req.user.id));
});

// GET /api/profiles/:id
router.get('/:id', (req, res) => {
  const profile = ownProfile(req);
  if (!profile) return res.status(404).json({ message: 'Profile not found' });
  res.json(profile);
});

// POST /api/profiles
router.post('/', (req, res) => {
  const { values, error } = validate(req.body);
  if (error) return res.status(400).json({ message: error });
  res.status(201).json(db.insert('profiles', { ...values, userId: req.user.id }));
});

// PUT /api/profiles/:id
router.put('/:id', (req, res) => {
  if (!ownProfile(req)) return res.status(404).json({ message: 'Profile not found' });
  const { values, error } = validate(req.body, { partial: true });
  if (error) return res.status(400).json({ message: error });
  res.json(db.update('profiles', req.params.id, values));
});

// DELETE /api/profiles/:id
router.delete('/:id', (req, res) => {
  if (!ownProfile(req)) return res.status(404).json({ message: 'Profile not found' });
  db.remove('profiles', req.params.id);
  res.status(204).end();
});

export default router;
