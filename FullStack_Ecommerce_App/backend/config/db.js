const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const seedProducts = require('../data/seedProducts.json');

const dbFile = path.join(__dirname, '../data/ecommerce_db.json');

let database = {
  users: [],
  products: [],
  carts: {}, // userId -> cart items array
  orders: [],
  reviews: []
};

// Initialize or load existing DB
const initDb = async () => {
  if (fs.existsSync(dbFile)) {
    try {
      const data = fs.readFileSync(dbFile, 'utf8');
      database = JSON.parse(data);
      console.log(`📦 Loaded ${database.products.length} products and ${database.users.length} users from storage.`);
      return;
    } catch (e) {
      console.warn('⚠️ Could not parse existing DB file, creating fresh database.');
    }
  }

  // Seed default admin and sample users
  const salt = await bcrypt.genSalt(10);
  const adminPass = await bcrypt.hash('admin123', salt);
  const userPass = await bcrypt.hash('user123', salt);

  database.users = [
    {
      id: 1,
      name: 'Admin Manager',
      email: 'admin@ecommerce.com',
      password: adminPass,
      role: 'admin',
      createdAt: new Date().toISOString()
    },
    {
      id: 2,
      name: 'John Customer',
      email: 'customer@ecommerce.com',
      password: userPass,
      role: 'customer',
      address: {
        street: '123 Tech Boulevard',
        city: 'San Francisco',
        state: 'CA',
        zip: '94105',
        country: 'USA'
      },
      createdAt: new Date().toISOString()
    }
  ];

  database.products = [...seedProducts];
  database.carts = {};
  database.orders = [
    {
      id: 'ORD-84920',
      userId: 2,
      customerName: 'John Customer',
      customerEmail: 'customer@ecommerce.com',
      items: [
        {
          productId: 1,
          name: 'SonicPro Wireless ANC Headphones',
          price: 169.99,
          quantity: 1,
          image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80'
        }
      ],
      shippingAddress: {
        street: '123 Tech Boulevard',
        city: 'San Francisco',
        state: 'CA',
        zip: '94105',
        country: 'USA'
      },
      paymentMethod: 'Credit Card',
      paymentStatus: 'Paid',
      subtotal: 169.99,
      tax: 13.60,
      shipping: 0,
      total: 183.59,
      orderStatus: 'Processing',
      createdAt: new Date(Date.now() - 86400000 * 2).toISOString()
    }
  ];
  database.reviews = [
    {
      id: 1,
      productId: 1,
      userId: 2,
      userName: 'John Customer',
      rating: 5,
      comment: 'Incredible sound quality and ANC is top tier! Battery lasts all week.',
      createdAt: new Date().toISOString()
    }
  ];

  saveDb();
  console.log('✅ Initialized and seeded Ecommerce Database.');
};

const saveDb = () => {
  try {
    fs.writeFileSync(dbFile, JSON.stringify(database, null, 2), 'utf8');
  } catch (err) {
    console.error('Failed to save DB state:', err);
  }
};

module.exports = {
  initDb,
  saveDb,
  getDb: () => database
};
