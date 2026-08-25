const { getDb, saveDb } = require('../config/db');

const getCart = (req, res, next) => {
  try {
    const db = getDb();
    const cart = db.carts[req.user.id] || [];

    // Calculate subtotal, items count
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

    res.status(200).json({
      success: true,
      data: {
        items: cart,
        totalItems,
        subtotal: Number(subtotal.toFixed(2)),
        shipping: subtotal > 100 || subtotal === 0 ? 0 : 9.99,
        tax: Number((subtotal * 0.08).toFixed(2)),
        total: Number((subtotal + (subtotal > 100 || subtotal === 0 ? 0 : 9.99) + (subtotal * 0.08)).toFixed(2))
      }
    });
  } catch (err) {
    next(err);
  }
};

const addToCart = (req, res, next) => {
  try {
    const { productId, quantity = 1 } = req.body;
    const db = getDb();

    const product = db.products.find(p => p.id === Number(productId));
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

    if (!db.carts[req.user.id]) {
      db.carts[req.user.id] = [];
    }

    const existingIdx = db.carts[req.user.id].findIndex(i => i.productId === product.id);
    if (existingIdx !== -1) {
      db.carts[req.user.id][existingIdx].quantity += Number(quantity);
    } else {
      db.carts[req.user.id].push({
        productId: product.id,
        name: product.name,
        price: product.discountPrice || product.price,
        originalPrice: product.price,
        image: product.image,
        category: product.category,
        quantity: Number(quantity)
      });
    }

    saveDb();
    getCart(req, res, next);
  } catch (err) {
    next(err);
  }
};

const updateCartItem = (req, res, next) => {
  try {
    const { productId, quantity } = req.body;
    const db = getDb();

    if (!db.carts[req.user.id]) {
      db.carts[req.user.id] = [];
    }

    if (quantity <= 0) {
      db.carts[req.user.id] = db.carts[req.user.id].filter(i => i.productId !== Number(productId));
    } else {
      const item = db.carts[req.user.id].find(i => i.productId === Number(productId));
      if (item) item.quantity = Number(quantity);
    }

    saveDb();
    getCart(req, res, next);
  } catch (err) {
    next(err);
  }
};

const clearCart = (req, res, next) => {
  try {
    const db = getDb();
    db.carts[req.user.id] = [];
    saveDb();
    res.status(200).json({ success: true, message: 'Cart cleared successfully' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getCart, addToCart, updateCartItem, clearCart };
