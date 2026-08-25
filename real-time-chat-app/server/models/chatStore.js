const fs = require('fs');
const path = require('path');

const dataDir = path.join(__dirname, '../../data');
const storePath = path.join(dataDir, 'chat_db.json');

class ChatStore {
  constructor() {
    this.rooms = [
      { id: 'general', name: 'general', topic: 'Company-wide general discussions & announcements', isPrivate: false, icon: '💬' },
      { id: 'tech-talk', name: 'tech-talk', topic: 'Architecture, engineering, frameworks & best practices', isPrivate: false, icon: '⚡' },
      { id: 'random', name: 'random', topic: 'Watercooler chat, memes, and off-topic fun', isPrivate: false, icon: '☕' },
      { id: 'project-updates', name: 'project-updates', topic: 'Daily syncs and sprint progress', isPrivate: false, icon: '🚀' }
    ];

    this.messages = [];
    this.directMessages = [];
    this.users = new Map(); // socketId -> { id, username, avatar, status, currentRoom }

    this.initSampleData();
  }

  initSampleData() {
    if (this.messages.length === 0) {
      const now = Date.now();
      this.messages = [
        {
          id: 'msg-1',
          roomId: 'general',
          sender: { id: 'u-bot', username: 'System Bot', avatar: '🤖', isBot: true },
          text: 'Welcome to the Real-Time Chat Application! Connect with teammates, switch channels, or send direct messages.',
          reactions: { '👋': ['u-bot'], '🚀': ['u-bot'] },
          timestamp: new Date(now - 3600000).toISOString()
        },
        {
          id: 'msg-2',
          roomId: 'tech-talk',
          sender: { id: 'u-alex', username: 'Alex Rivera', avatar: '👨‍💻' },
          text: 'Check out our new WebSockets and Node.js microservice architecture! High throughput and ultra-low latency.',
          reactions: { '🔥': ['u-alex'] },
          timestamp: new Date(now - 1800000).toISOString()
        }
      ];
    }
  }

  getRooms() {
    return this.rooms;
  }

  getRoom(roomId) {
    return this.rooms.find(r => r.id === roomId) || null;
  }

  createRoom({ name, topic, isPrivate = false, icon = '📁' }) {
    const slug = name.toLowerCase().replace(/[^a-z0-9-_]/g, '-');
    if (this.getRoom(slug)) {
      return null;
    }
    const newRoom = { id: slug, name: slug, topic: topic || `Channel #${slug}`, isPrivate, icon };
    this.rooms.push(newRoom);
    return newRoom;
  }

  addMessage({ roomId, sender, text, attachments = [] }) {
    const msg = {
      id: `msg-${Date.now()}-${Math.random().toString(36).substring(7)}`,
      roomId,
      sender,
      text,
      attachments,
      reactions: {},
      timestamp: new Date().toISOString()
    };
    this.messages.push(msg);
    if (this.messages.length > 500) this.messages.shift();
    return msg;
  }

  getRoomMessages(roomId, limit = 50) {
    return this.messages.filter(m => m.roomId === roomId).slice(-limit);
  }

  addDirectMessage({ fromUser, toUser, text }) {
    const dm = {
      id: `dm-${Date.now()}-${Math.random().toString(36).substring(7)}`,
      from: fromUser,
      to: toUser,
      text,
      timestamp: new Date().toISOString()
    };
    this.directMessages.push(dm);
    return dm;
  }

  getDirectMessages(user1, user2) {
    return this.directMessages.filter(
      m => (m.from.username === user1 && m.to.username === user2) ||
           (m.from.username === user2 && m.to.username === user1)
    );
  }

  addReaction(messageId, emoji, username) {
    const msg = this.messages.find(m => m.id === messageId);
    if (!msg) return null;
    if (!msg.reactions) msg.reactions = {};
    if (!msg.reactions[emoji]) msg.reactions[emoji] = [];

    const idx = msg.reactions[emoji].indexOf(username);
    if (idx !== -1) {
      msg.reactions[emoji].splice(idx, 1);
      if (msg.reactions[emoji].length === 0) delete msg.reactions[emoji];
    } else {
      msg.reactions[emoji].push(username);
    }
    return msg;
  }

  // Active Users registry
  addUser(socketId, userData) {
    this.users.set(socketId, { socketId, ...userData, status: 'online', joinedAt: new Date().toISOString() });
    return this.users.get(socketId);
  }

  removeUser(socketId) {
    const user = this.users.get(socketId);
    this.users.delete(socketId);
    return user;
  }

  getUser(socketId) {
    return this.users.get(socketId);
  }

  getUserByUsername(username) {
    for (const u of this.users.values()) {
      if (u.username.toLowerCase() === username.toLowerCase()) return u;
    }
    return null;
  }

  getAllOnlineUsers() {
    const unique = new Map();
    for (const u of this.users.values()) {
      unique.set(u.username, u);
    }
    return Array.from(unique.values());
  }

  updateUserStatus(socketId, status) {
    const user = this.users.get(socketId);
    if (user) {
      user.status = status;
      return user;
    }
    return null;
  }
}

module.exports = new ChatStore();
