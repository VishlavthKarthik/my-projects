const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
const config = require('./config/config');
const { initDb } = require('./config/db');
const routes = require('./routes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({ origin: config.corsOrigin }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

if (config.nodeEnv !== 'test') {
  app.use(morgan('dev'));
}

// API Routes
app.use('/api', routes);

// Serve Frontend static assets if built
const frontendDist = path.join(__dirname, '../frontend/dist');
const frontendPublic = path.join(__dirname, '../frontend/public');

app.use(express.static(frontendDist));
app.use(express.static(frontendPublic));

app.get('*', (req, res, next) => {
  if (req.originalUrl.startsWith('/api')) {
    return next();
  }
  const distIndex = path.join(frontendDist, 'index.html');
  const publicIndex = path.join(frontendPublic, 'index.html');
  const fs = require('fs');
  if (fs.existsSync(distIndex)) {
    return res.sendFile(distIndex);
  }
  if (fs.existsSync(publicIndex)) {
    return res.sendFile(publicIndex);
  }
  res.send(`
    <!DOCTYPE html>
    <html>
      <head><title>FullStack E-Commerce App</title></head>
      <body style="font-family: sans-serif; text-align: center; padding: 50px;">
        <h2>FullStack E-Commerce App API Running</h2>
        <p>API Base: <a href="/api/products">/api/products</a></p>
      </body>
    </html>
  `);
});

// Error handling
app.use(notFound);
app.use(errorHandler);

if (require.main === module) {
  initDb().then(() => {
    app.listen(config.port, () => {
      console.log(`🛒 FullStack E-Commerce Server running on http://localhost:${config.port}`);
    });
  });
}

module.exports = app;
