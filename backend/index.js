const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const { seedAdmin } = require('./config/seed');

dotenv.config();
// Courier Render setup
const serveCourier = process.env.RENDER === 'true' || process.env.NODE_ENV === 'production';
if (serveCourier) {
  for (const key of ['MONGO_URI','ADMIN_EMAIL','ADMIN_PASSWORD','JWT_SECRET']) {
    if (!process.env[key]?.trim()) throw new Error('Missing setting: ' + key);
  }
  if (process.env.JWT_SECRET.length < 32) throw new Error('Generate a longer JWT_SECRET');
  if (process.env.ADMIN_PASSWORD.length < 12) throw new Error('Use an admin password of 12+ characters');
  if (!require('node:fs').existsSync(require('node:path').resolve(__dirname, '../frontend/build/index.html')))
    throw new Error('Frontend missing. Run npm run build first.');
}

const authRoutes = require('./routes/auth');
const usersRoutes = require('./routes/users');
const contactsRoutes = require('./routes/contacts');
const parcelsRoutes = require('./routes/parcels');
const bookingsRoutes = require('./routes/bookings');

const PORT = process.env.PORT || 5000;

const app = express();

if (!serveCourier) app.use(cors({ origin: process.env.FRONTEND_ORIGIN || 'http://localhost:3000' }));
app.use(express.json());
app.use(morgan('dev'));

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/auth', authRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/contacts', contactsRoutes);
app.use('/api/parcels', parcelsRoutes);
app.use('/api/bookings', bookingsRoutes);

// Serve the React build and client routes without intercepting API errors.
if (serveCourier) {
  const webRoot = require('node:path').resolve(__dirname, '../frontend/build');
  app.use('/api', (req, res) => res.status(404).json({ message: 'Not found' }));
  app.use(express.static(webRoot));
  app.get('*', (req, res, next) => {
    if (!req.accepts('html')) return next();
    res.sendFile(require('node:path').join(webRoot, 'index.html'));
  });
}

// 404
app.use((req, res) => {
  res.status(404).json({ message: 'Not found' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(err.status || 500).json({ message: err.message || 'Server error' });
});

(async () => {
  await connectDB();
  await seedAdmin();
  app.listen(PORT, serveCourier ? '0.0.0.0' : 'localhost', () => {
    console.log(`Backend running on port ${PORT}`);
  });
})();
