const chatStore = require('../models/chatStore');

const setupChatSocket = (io) => {
  io.on('connection', (socket) => {
    console.log(`🔌 Client connected: ${socket.id}`);

    // User joins chat session
    socket.on('user:join', ({ username, avatar }) => {
      const user = chatStore.addUser(socket.id, {
        username: username || `Guest_${socket.id.substring(0, 4)}`,
        avatar: avatar || '👤',
        currentRoom: 'general'
      });

      socket.join('general');

      // Send initial data to connected client
      socket.emit('session:init', {
        user,
        rooms: chatStore.getRooms(),
        onlineUsers: chatStore.getAllOnlineUsers(),
        messages: chatStore.getRoomMessages('general')
      });

      // Broadcast new online user to everyone
      io.emit('users:update', chatStore.getAllOnlineUsers());

      // Broadcast system notice to channel
      io.to('general').emit('system:notification', {
        type: 'join',
        text: `${user.username} joined #general`,
        timestamp: new Date().toISOString()
      });
    });

    // Room switching
    socket.on('room:join', ({ roomId }) => {
      const user = chatStore.getUser(socket.id);
      if (!user) return;

      const prevRoom = user.currentRoom;
      if (prevRoom) {
        socket.leave(prevRoom);
      }

      socket.join(roomId);
      user.currentRoom = roomId;

      socket.emit('room:history', {
        roomId,
        messages: chatStore.getRoomMessages(roomId)
      });
    });

    // Send public message to current room
    socket.on('chat:message', ({ text, roomId, attachments }) => {
      const user = chatStore.getUser(socket.id);
      if (!user || !text || !text.trim()) return;

      const targetRoom = roomId || user.currentRoom || 'general';
      const msg = chatStore.addMessage({
        roomId: targetRoom,
        sender: { id: socket.id, username: user.username, avatar: user.avatar },
        text: text.trim(),
        attachments: attachments || []
      });

      io.to(targetRoom).emit('message:received', msg);
    });

    // Direct 1-on-1 private message
    socket.on('direct:message', ({ toUsername, text }) => {
      const user = chatStore.getUser(socket.id);
      if (!user || !text || !text.trim()) return;

      const recipient = chatStore.getUserByUsername(toUsername);
      const dm = chatStore.addDirectMessage({
        fromUser: { username: user.username, avatar: user.avatar },
        toUser: { username: toUsername },
        text: text.trim()
      });

      socket.emit('direct:received', dm);
      if (recipient && recipient.socketId) {
        io.to(recipient.socketId).emit('direct:received', dm);
      }
    });

    // Typing indicator
    socket.on('chat:typing', ({ roomId, isTyping }) => {
      const user = chatStore.getUser(socket.id);
      if (!user) return;
      socket.to(roomId || user.currentRoom || 'general').emit('chat:typing', {
        username: user.username,
        isTyping
      });
    });

    // Message reaction
    socket.on('message:reaction', ({ messageId, emoji, roomId }) => {
      const user = chatStore.getUser(socket.id);
      if (!user) return;

      const updated = chatStore.addReaction(messageId, emoji, user.username);
      if (updated) {
        io.to(roomId || 'general').emit('message:reaction_update', {
          messageId,
          reactions: updated.reactions
        });
      }
    });

    // User status update (online, away, busy)
    socket.on('user:status', ({ status }) => {
      const user = chatStore.updateUserStatus(socket.id, status);
      if (user) {
        io.emit('users:update', chatStore.getAllOnlineUsers());
      }
    });

    // Disconnect
    socket.on('disconnect', () => {
      const user = chatStore.removeUser(socket.id);
      if (user) {
        console.log(`❌ Client disconnected: ${user.username} (${socket.id})`);
        io.emit('users:update', chatStore.getAllOnlineUsers());
        if (user.currentRoom) {
          io.to(user.currentRoom).emit('system:notification', {
            type: 'leave',
            text: `${user.username} left the chat`,
            timestamp: new Date().toISOString()
          });
        }
      }
    });
  });
};

module.exports = setupChatSocket;
