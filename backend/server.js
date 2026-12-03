import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import db, { dbReady, checkDatabaseHealth } from './db/database.js';
import productRoutes from './routes/products.js';
import orderRoutes from './routes/orders.js';

const app = express();
const PORT = process.env.PORT || 5000;
const isProduction = process.env.NODE_ENV === 'production';

// Trust Render / reverse proxy headers
app.set('trust proxy', 1);

// Parse configured frontend origins (supports comma-separated URLs)
function getAllowedOrigins() {
  const raw = [process.env.CORS_ORIGIN, process.env.FRONTEND_URL]
    .filter(Boolean)
    .join(',');

  const configured = raw
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);

  if (!isProduction) {
    configured.push('http://localhost:5173', 'http://127.0.0.1:5173', 'http://localhost:4173');
  }

  return [...new Set(configured)];
}

const allowedOrigins = getAllowedOrigins();
const allowVercelPreviews = process.env.ALLOW_VERCEL_PREVIEWS === 'true';

const corsOptions = {
  origin(origin, callback) {
    // Allow non-browser requests (health checks, curl, server-to-server)
    if (!origin) {
      return callback(null, true);
    }

    const normalizedOrigin = origin.replace(/\/+$/, '');

    // If no origins configured yet, allow requests (startup warning is logged in production)
    if (allowedOrigins.length === 0 && !allowVercelPreviews) {
      return callback(null, true);
    }

    if (allowedOrigins.includes(normalizedOrigin)) {
      return callback(null, true);
    }

    // Allow Vercel preview deployments when enabled
    if (allowVercelPreviews && /^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(normalizedOrigin)) {
      return callback(null, true);
    }

    const corsErr = new Error(`CORS policy: Origin ${origin} is not allowed`);
    corsErr.status = 403;
    return callback(corsErr);
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

// Security and utility middlewares
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);
app.use(cors(corsOptions));
app.use(express.json({ limit: '1mb' }));

// Ensure SQLite schema and seed data are ready before handling requests
app.use(async (req, res, next) => {
  try {
    await dbReady;
    next();
  } catch (err) {
    next(err);
  }
});

// Public health check endpoint (used by Render & uptime monitors)
app.get(['/health', '/api/health'], async (req, res) => {
  try {
    const dbStatus = await checkDatabaseHealth();
    res.status(200).json({
      status: 'ok',
      service: 'eterna-backend',
      environment: process.env.NODE_ENV || 'development',
      database: 'connected',
      productCount: dbStatus?.productCount ?? 0,
      uptime: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error('Health check failed:', err);
    res.status(503).json({
      status: 'error',
      service: 'eterna-backend',
      database: 'disconnected',
      timestamp: new Date().toISOString(),
    });
  }
});

// Newsletter subscription endpoint
app.post('/api/newsletter', (req, res, next) => {
  const { email } = req.body || {};
  if (!email || typeof email !== 'string' || !email.includes('@')) {
    return res.status(400).json({ error: 'A valid email address is required' });
  }

  db.run(
    'INSERT OR IGNORE INTO newsletter_subscribers (email) VALUES (?)',
    [email.trim().toLowerCase()],
    function (err) {
      if (err) return next(err);
      res.status(200).json({
        success: true,
        message: 'Thank you for subscribing to The Atelier.',
      });
    }
  );
});

// Private appointment booking endpoint
app.post('/api/appointments', (req, res, next) => {
  const { email, city, preferredDate, notes } = req.body || {};
  if (!email || typeof email !== 'string' || !email.includes('@')) {
    return res.status(400).json({ error: 'A valid email address is required' });
  }

  db.run(
    'INSERT INTO appointments (email, city, preferredDate, notes) VALUES (?, ?, ?, ?)',
    [email.trim().toLowerCase(), city || 'General Inquiry', preferredDate || '', notes || ''],
    function (err) {
      if (err) return next(err);
      res.status(201).json({
        success: true,
        message: 'Appointment request received. Our concierge will contact you shortly.',
      });
    }
  );
});

// Resource routes
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);

// Public root status route
app.get('/', (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'eterna-backend',
    message: 'Eterna Backend is running successfully',
    health: '/api/health',
  });
});

// 404 Handler for unmatched routes
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Global Error Handler - Prevents the server from crashing
app.use((err, req, res, next) => {
  if (err.status === 403) {
    return res.status(403).json({ error: err.message });
  }

  console.error('Unhandled Exception:', err);

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON payload' });
  }

  res.status(err.status || 500).json({
    error: err.status ? err.message : 'Internal Server Error',
    ...(isProduction ? {} : { details: err.message }),
  });
});

if (process.env.SKIP_SERVER_LISTEN !== 'true') {
  if (isProduction && allowedOrigins.length === 0) {
    console.warn('Warning: Neither FRONTEND_URL nor CORS_ORIGIN is set; CORS is currently permissive.');
  }
  app.listen(PORT, () => {
    console.log(`ETERNA Backend listening on port ${PORT}`);
  });
}

export default app;
