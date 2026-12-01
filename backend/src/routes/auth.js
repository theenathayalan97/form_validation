import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { db } from '../db.js';
import { JWT_SECRET, JWT_EXPIRES_IN } from '../config.js';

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
router.post('/login', (req, res) => {
  const username = String(req.body?.username ?? '').trim();
  const password = String(req.body?.password ?? '');
  const user = db.findOne('users', (u) => u.username.toLowerCase() === username.toLowerCase());
  if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
    return res.status(401).json({ message: 'Invalid username or password' });
  }
  res.json({ token: issueToken(user), user: publicUser(user) });
});

export default router;
