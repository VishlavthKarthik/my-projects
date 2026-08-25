const http = require('http');
const path = require('path');
const express = require('express');
const { Server } = require('socket.io');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const config = require('./config/config');
const apiRoutes = require('./routes/apiRoutes');
const setupChatSocket = require('./sockets/chatSocket');

const app = express();
const server = http.createServer(app);

// Initialize Socket.io
const io = new Server(server, {
  cors: {
    origin: config.corsOrigin,
    methods: ['GET', 'POST']
  }
});

// Middleware
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({ origin: config.corsOrigin }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

if (config.nodeEnv !== 'test') {
  app.use(morgan('dev'));
}

// REST API
app.use('/api', apiRoutes);

// Static Web Client
app.use(express.static(path.join(__dirname, '../public')));

// Initialize WebSocket event listeners
setupChatSocket(io);

if (require.main === module) {
  server.listen(config.port, () => {
    console.log(`💬 Real-Time Chat App running on http://localhost:${config.port}`);
  });
}

module.exports = { app, server, io };
