import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import { PORT, CORS_ORIGIN } from './config.js';
import { db } from './db.js';
import authRoutes from './routes/auth.js';
import profileRoutes from './routes/profiles.js';

const app = express();
app.use(cors({ origin: CORS_ORIGIN }));
app.use(express.json());

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
app.use('/api', authRoutes);
app.use('/api/profiles', profileRoutes);

app.use((_req, res) => res.status(404).json({ message: 'Not found' }));
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || 'Server error' });
});

// Seed a demo user on first run so the login page works out of the box.
if (db.findAll('users').length === 0) {
  db.insert('users', { username: 'admin', passwordHash: bcrypt.hashSync('admin123', 10) });
  console.log('Seeded demo user -> username: admin, password: admin123');
}

app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
