# 💬 PulseChat - Real-Time Collaboration & Messaging Application

A high-performance **Real-Time Multi-Channel Chat and Direct Messaging Web Application** built with **Node.js, Express, Socket.IO, and a modern dark-mode responsive interface**.

---

## 🌟 Key Features

- **Real-Time Bi-Directional Communication**:
  - Powered by **Socket.IO** with automatic WebSocket upgrades and fallback transports.
  - Sub-millisecond broadcast latency for channels and direct messages.
- **Channels & Direct Messages**:
  - Public & custom project channels (`#general`, `#tech-talk`, `#random`, etc.).
  - Direct 1-on-1 private messaging between connected members.
  - Create new channels with custom names and topics.
- **Live User Presence & Typing**:
  - Live online / away / busy user status indicators.
  - Real-time typing indicators (*"Alice is typing..."*).
  - Online member counter and directory in right-hand sidebar.
- **Interactive Messaging Features**:
  - Message reactions with emoji badges (👍, ❤️, 🚀, 🔥).
  - Pinned announcements and system bot welcome messages.
  - Message search and keyword filter.
  - Attachment simulation.
- **RESTful Endpoints & Test Suite**:
  - REST endpoints for channel querying, user directory, and message history.
  - Automated Socket.IO integration tests.

---

## 🏗️ Architecture

```
real-time-chat-app/
├── server/
│   ├── config/                # Environment variables and ports
│   ├── models/                # In-memory and persistent chat storage
│   ├── routes/                # REST API routes (/api/rooms, /api/messages, etc.)
│   ├── sockets/               # Socket.IO event handlers and rooms logic
│   └── index.js               # Express + Socket.IO server entrypoint
├── public/
│   └── index.html             # Sleek modern Discord / Slack styled SPA UI
├── tests/
│   └── chat.test.js           # Socket.IO & REST integration tests
├── package.json
└── README.md
```

---

## 🚀 Quick Start

### 1. Installation
```bash
# Navigate to the project directory
cd real-time-chat-app

# Install dependencies
npm install
```

### 2. Start the Server
```bash
# Start the real-time server
npm start
```

Visit the application at: **`http://localhost:3000`**

---

## 📡 Socket.IO Event Reference

### Client to Server
| Event | Payload | Description |
|---|---|---|
| `user:join` | `{ username, avatar }` | Register client session and broadcast presence |
| `room:join` | `{ roomId }` | Switch channel and request message history |
| `chat:message` | `{ text, roomId, attachments }` | Broadcast public message to target room |
| `direct:message` | `{ toUsername, text }` | Send private direct message to recipient |
| `chat:typing` | `{ roomId, isTyping }` | Send live typing state |
| `message:reaction` | `{ messageId, emoji, roomId }` | Toggle emoji reaction on a message |
| `user:status` | `{ status }` | Update presence (`online`, `away`, `busy`) |

### Server to Client
| Event | Payload | Description |
|---|---|---|
| `session:init` | `{ user, rooms, onlineUsers, messages }` | Initial workspace state payload |
| `room:history` | `{ roomId, messages }` | Channel message logs |
| `message:received`| `msg` object | Broadcast new message to channel |
| `direct:received` | `dm` object | Deliver 1-on-1 private message |
| `users:update` | `User[]` | Updated roster of online users |
| `system:notification` | `{ type, text }` | Server announcements and alerts |

---

## 🧪 Automated Testing

```bash
npm test
```

---

## 📄 License
MIT © [Vishlavth Karthik](https://github.com/VishlavthKarthik)
