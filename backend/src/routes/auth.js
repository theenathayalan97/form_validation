import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { db } from '../db.js';
import { JWT_SECRET, JWT_EXPIRES_IN } from '../config.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

const publicUser = (u) => ({ id: u.id, username: u.username });

function issueToken(user) {
  return jwt.sign({ sub: user.id, username: user.username }, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
  });
}

// POST /api/register  { username, password }
router.post('/register', (req, res) => {
  const username = String(req.body?.username ?? '').trim();
  const password = String(req.body?.password ?? '');
  if (!username || !password) {
    return res.status(400).json({ message: 'username and password are required' });
  }
  if (password.length < 6) {
    return res.status(400).json({ message: 'password must be at least 6 characters' });
  }
  if (db.findOne('users', (u) => u.username.toLowerCase() === username.toLowerCase())) {
    return res.status(409).json({ message: 'username already taken' });
  }
  const user = db.insert('users', { username, passwordHash: bcrypt.hashSync(password, 10) });
  res.status(201).json({ token: issueToken(user), user: publicUser(user) });
});

// POST /api/login  { username, password }
// Success -> 200 { success: true, message, token, user }
// Failure -> 400 (missing fields) / 401 (invalid user or password) { success: false, message }
router.post('/login', (req, res) => {
  const username = String(req.body?.username ?? '').trim();
  const password = String(req.body?.password ?? '');
  if (!username || !password) {
    return res.status(400).json({ success: false, message: 'Username and password are required' });
  }
  const user = db.findOne('users', (u) => u.username.toLowerCase() === username.toLowerCase());
  if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
    return res.status(401).json({ success: false, message: 'Invalid username or password' });
  }
  res.json({
    success: true,
    message: 'Login successful',
    token: issueToken(user),
    user: publicUser(user),
  });
});

// GET /api/verify  (Authorization: Bearer <token>)
// Lets the frontend check whether a stored token is still valid.
router.get('/verify', requireAuth, (req, res) => {
  const user = db.findById('users', req.user.id);
  if (!user) return res.status(401).json({ success: false, message: 'User no longer exists' });
  res.json({ success: true, user: publicUser(user) });
});

export default router;
