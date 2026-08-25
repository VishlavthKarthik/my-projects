const express = require('express');
const router = express.Router();
const chatStore = require('../models/chatStore');

router.get('/health', (req, res) => {
  res.json({
    status: 'online',
    service: 'Real-Time Chat Engine',
    activeUsers: chatStore.getAllOnlineUsers().length,
    timestamp: new Date().toISOString()
  });
});

router.get('/rooms', (req, res) => {
  res.json({ success: true, data: chatStore.getRooms() });
});

router.post('/rooms', (req, res) => {
  const { name, topic, isPrivate, icon } = req.body;
  if (!name) return res.status(400).json({ success: false, message: 'Room name is required' });

  const room = chatStore.createRoom({ name, topic, isPrivate, icon });
  if (!room) return res.status(409).json({ success: false, message: 'Room already exists' });

  res.status(201).json({ success: true, data: room });
});

router.get('/messages/:roomId', (req, res) => {
  const messages = chatStore.getRoomMessages(req.params.roomId);
  res.json({ success: true, count: messages.length, data: messages });
});

router.get('/direct/:user1/:user2', (req, res) => {
  const messages = chatStore.getDirectMessages(req.params.user1, req.params.user2);
  res.json({ success: true, count: messages.length, data: messages });
});

router.get('/users', (req, res) => {
  res.json({ success: true, data: chatStore.getAllOnlineUsers() });
});

module.exports = router;
