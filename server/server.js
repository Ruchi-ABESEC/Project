// Load environment variables from .env before importing modules that read process.env.
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const eventRoutes = require('./routes/eventRoutes');
const rsvpRoutes = require('./routes/rsvpRoutes');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

const app = express();

// Build CORS allowlist from CLIENT_URL (supports comma-separated origins for local + production Vercel URLs).
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow non-browser clients (curl, Postman, server-to-server health checks) with no Origin header.
      if (!origin) {
        return callback(null, true);
      }

      const normalizedOrigin = origin.replace(/\/+$/, '');
      if (allowedOrigins.includes(normalizedOrigin)) {
        return callback(null, true);
      }

      const corsError = new Error(`CORS blocked: Origin ${origin} is not allowed.`);
      corsError.statusCode = 403;
      return callback(corsError);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// Parse incoming JSON bodies with a safe payload size cap.
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// Lightweight health check endpoint used by hosting platforms (Render, Railway, etc.).
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    service: 'EventHub API',
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
});

// Mount feature API routers under the /api namespace.
app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/rsvps', rsvpRoutes);

// Catch unmatched routes and handle all errors consistently in JSON format.
app.use(notFound);
app.use(errorHandler);

const PORT = Number(process.env.PORT) || 5000;

/**
 * Connects to MongoDB first, then begins accepting HTTP requests.
 * Ensures the server never serves traffic before its database dependency is ready.
 */
const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`EventHub server listening on port ${PORT}`);
      console.log(`Allowed CORS origin(s): ${allowedOrigins.join(', ')}`);
    });
  } catch (error) {
    console.error('Failed to start EventHub server:', error.message);
    process.exit(1);
  }
};

// Only bind a port when executed directly (`node server.js`), aiding future test imports.
if (require.main === module) {
  startServer();
}

module.exports = app;
