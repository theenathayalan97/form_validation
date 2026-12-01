import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../config.js';

// Protects a route: requires "Authorization: Bearer <token>".
// On success sets req.user = { id, username }; otherwise responds 401 with a reason.
export function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ success: false, message: 'Access denied: token missing' });
  }
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = { id: payload.sub, username: payload.username };
    next();
  } catch (err) {
    const message =
      err.name === 'TokenExpiredError' ? 'Session expired, please log in again' : 'Invalid token';
    res.status(401).json({ success: false, message });
  }
}
