const { test, describe, before, after } = require('node:test');
const assert = require('node:assert');
const app = require('../server');

let server;
let port = 5098;
let baseUrl = `http://localhost:${port}/api/v1`;

describe('Authentication & User Flow Tests', () => {
  before(async () => {
    await new Promise((resolve) => {
      server = app.listen(port, () => {
        resolve();
      });
    });
  });

  after(async () => {
    await new Promise((resolve) => {
      server.close(resolve);
    });
  });

  test('GET /health returns 200 and online status', async () => {
    const res = await fetch(`${baseUrl}/health`);
    assert.strictEqual(res.status, 200);
    const body = await res.json();
    assert.strictEqual(body.status, 'online');
  });

  test('POST /auth/register creates user and returns JWT', async () => {
    const random = Math.random().toString(36).substring(7);
    const payload = {
      username: `tester_${random}`,
      email: `tester_${random}@example.com`,
      password: 'password123',
      full_name: 'Test Runner'
    };

    const res = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    assert.strictEqual(res.status, 201);
    const body = await res.json();
    assert.strictEqual(body.success, true);
    assert.ok(body.data.token);
    assert.strictEqual(body.data.user.email, payload.email);
  });

  test('POST /auth/login fails with invalid password', async () => {
    const res = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'nonexistent@example.com', password: 'wrong' })
    });

    assert.strictEqual(res.status, 401);
    const body = await res.json();
    assert.strictEqual(body.success, false);
  });
});
