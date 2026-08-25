const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
const config = require('./config/config');
const db = require('./config/db');
const routes = require('./routes');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');
const { apiLimiter } = require('./middleware/rateLimiter');

const app = express();

// Security Middlewares
app.use(helmet({
  contentSecurityPolicy: false // Allow interactive API UI assets
}));
app.use(cors({ origin: config.cors.origin }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request Logging
if (config.nodeEnv !== 'test') {
  app.use(morgan('dev'));
}

// Rate Limiting
app.use('/api/', apiLimiter);

// Serve Interactive API Docs & Frontend
app.use(express.static(path.join(__dirname, 'public')));

// Mount API Routes
app.use('/api/v1', routes);

// Error Handling
app.use(notFound);
app.use(errorHandler);

if (require.main === module) {
  // Start Server
  const server = app.listen(config.port, async () => {
    console.log(`🚀 Task Manager API Server running on port ${config.port} [${config.nodeEnv}]`);
    console.log(`📖 API Documentation available at: http://localhost:${config.port}`);
    await db.testConnection();
  });

  // Graceful Shutdown
  const shutdown = () => {
    console.log('Shutting down gracefully...');
    server.close(() => {
      console.log('HTTP server closed.');
      process.exit(0);
    });
  };

  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

module.exports = app;
