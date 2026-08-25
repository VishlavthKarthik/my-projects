const { test, describe, before, after } = require('node:test');
const assert = require('node:assert');
const app = require('../backend/server');
const { initDb } = require('../backend/config/db');

let server;
let port = 4099;
let baseUrl;
let customerToken;
let adminToken;

describe('FullStack E-Commerce API Test Suite', () => {
  before(async () => {
    await initDb();
    await new Promise((resolve) => {
      server = app.listen(port, () => {
        baseUrl = `http://localhost:${port}/api`;
        resolve();
      });
    });

    // Login as default seeded customer
    const loginRes = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'customer@ecommerce.com', password: 'user123' })
    });
    const loginData = await loginRes.json();
    customerToken = loginData.data.token;

    // Login as admin
    const adminLoginRes = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@ecommerce.com', password: 'admin123' })
    });
    const adminData = await adminLoginRes.json();
    adminToken = adminData.data.token;
  });

  after(async () => {
    await new Promise((resolve) => {
      server.close(resolve);
    });
  });

  test('GET /products returns list of products', async () => {
    const res = await fetch(`${baseUrl}/products`);
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.success, true);
    assert.ok(data.data.length > 0);
  });

  test('GET /products?category=Audio filters by category', async () => {
    const res = await fetch(`${baseUrl}/products?category=Audio`);
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.success, true);
    assert.ok(data.data.every(p => p.category === 'Audio'));
  });

  test('POST /cart adds item to customer cart', async () => {
    const res = await fetch(`${baseUrl}/cart`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${customerToken}`
      },
      body: JSON.stringify({ productId: 1, quantity: 2 })
    });
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.success, true);
    assert.ok(data.data.items.length > 0);
  });

  test('POST /orders places an order from cart', async () => {
    const res = await fetch(`${baseUrl}/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${customerToken}`
      },
      body: JSON.stringify({
        items: [{ productId: 1, name: 'SonicPro Headphones', price: 169.99, quantity: 1 }],
        shippingAddress: { street: '123 Main St', city: 'Seattle', state: 'WA', zip: '98101' },
        paymentMethod: 'Credit Card'
      })
    });
    assert.strictEqual(res.status, 201);
    const data = await res.json();
    assert.strictEqual(data.success, true);
    assert.ok(data.data.id.startsWith('ORD-'));
  });

  test('GET /admin/stats returns store analytics for admin', async () => {
    const res = await fetch(`${baseUrl}/admin/stats`, {
      headers: {
        'Authorization': `Bearer ${adminToken}`
      }
    });
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.success, true);
    assert.ok(data.data.totalSales >= 0);
  });
});
