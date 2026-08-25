const { test, describe, before, after } = require('node:test');
const assert = require('node:assert');
const app = require('../server');

let server;
let port = 5099;
let baseUrl;
let authToken;

describe('Task Management Flow Tests', () => {
  before(async () => {
    await new Promise((resolve) => {
      server = app.listen(port, () => {
        baseUrl = `http://localhost:${port}/api/v1`;
        resolve();
      });
    });

    // Register a user for tests
    const random = Math.random().toString(36).substring(7);
    const regRes = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: `taskuser_${random}`,
        email: `taskuser_${random}@example.com`,
        password: 'password123',
        full_name: 'Task User'
      })
    });
    const regData = await regRes.json();
    authToken = regData.data.token;
  });

  after((done) => {
    server.close(done);
  });

  test('POST /tasks creates a new task', async () => {
    const payload = {
      title: 'Implement unit test suite',
      description: 'Add tests for task management endpoints',
      priority: 'high',
      status: 'in_progress',
      due_date: '2026-09-15'
    };

    const res = await fetch(`${baseUrl}/tasks`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`
      },
      body: JSON.stringify(payload)
    });

    assert.strictEqual(res.status, 201);
    const body = await res.json();
    assert.strictEqual(body.success, true);
    assert.strictEqual(body.data.title, payload.title);
  });

  test('GET /tasks returns task list', async () => {
    const res = await fetch(`${baseUrl}/tasks`, {
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    });

    assert.strictEqual(res.status, 200);
    const body = await res.json();
    assert.strictEqual(body.success, true);
    assert.ok(Array.isArray(body.data));
  });

  test('GET /tasks/stats returns summary statistics', async () => {
    const res = await fetch(`${baseUrl}/tasks/stats`, {
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    });

    assert.strictEqual(res.status, 200);
    const body = await res.json();
    assert.strictEqual(body.success, true);
  });
});
