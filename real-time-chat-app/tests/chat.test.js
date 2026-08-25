const { test, describe, before, after } = require('node:test');
const assert = require('node:assert');
const ioClient = require('socket.io-client');
const { server } = require('../server');

let port = 3099;
let baseUrl;
let socketUrl;

describe('Real-Time Chat Application Test Suite', () => {
  before(async () => {
    await new Promise((resolve) => {
      server.listen(port, () => {
        baseUrl = `http://localhost:${port}/api`;
        socketUrl = `http://localhost:${port}`;
        resolve();
      });
    });
  });

  after(async () => {
    await new Promise((resolve) => {
      server.close(resolve);
    });
  });

  test('GET /api/health returns 200 and service status', async () => {
    const res = await fetch(`${baseUrl}/health`);
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.status, 'online');
  });

  test('GET /api/rooms returns list of pre-configured rooms', async () => {
    const res = await fetch(`${baseUrl}/rooms`);
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.success, true);
    assert.ok(data.data.length >= 4);
    assert.ok(data.data.some(r => r.id === 'general'));
  });

  test('POST /api/rooms creates a new channel', async () => {
    const res = await fetch(`${baseUrl}/rooms`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'qa-testing', topic: 'Automated test channel' })
    });
    assert.strictEqual(res.status, 201);
    const data = await res.json();
    assert.strictEqual(data.success, true);
    assert.strictEqual(data.data.id, 'qa-testing');
  });

  test('Socket.IO Client connects, joins, and sends a chat message', async () => {
    const clientSocket = ioClient(socketUrl, {
      transports: ['websocket'],
      forceNew: true
    });

    await new Promise((resolve, reject) => {
      clientSocket.on('connect', () => {
        clientSocket.emit('user:join', { username: 'TestBot', avatar: '🤖' });
      });

      clientSocket.on('session:init', (data) => {
        assert.strictEqual(data.user.username, 'TestBot');
        clientSocket.emit('chat:message', { text: 'Hello from automated unit test!', roomId: 'general' });
      });

      clientSocket.on('message:received', (msg) => {
        if (msg.text === 'Hello from automated unit test!') {
          assert.strictEqual(msg.sender.username, 'TestBot');
          assert.strictEqual(msg.roomId, 'general');
          clientSocket.disconnect();
          resolve();
        }
      });

      setTimeout(() => {
        clientSocket.disconnect();
        reject(new Error('Socket message timed out'));
      }, 3000);
    });
  });
});
