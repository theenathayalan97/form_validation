import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../config.js';

// Requires "Authorization: Bearer <token>" and sets req.user = { id, username }.
export function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ message: 'Missing token' });
  }
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = { id: payload.sub, username: payload.username };
    next();
  } catch {
    res.status(401).json({ message: 'Invalid or expired token' });
  }
}
