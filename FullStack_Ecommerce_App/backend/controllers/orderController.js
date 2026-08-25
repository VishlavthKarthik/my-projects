const { getDb, saveDb } = require('../config/db');

const createOrder = (req, res, next) => {
  try {
    const { items, shippingAddress, paymentMethod = 'Credit Card' } = req.body;

    if (!items || !items.length) {
      return res.status(400).json({ success: false, message: 'Order must contain at least one item.' });
    }
    if (!shippingAddress || !shippingAddress.street || !shippingAddress.city) {
      return res.status(400).json({ success: false, message: 'Complete shipping address is required.' });
    }

    const subtotal = items.reduce((acc, item) => acc + (item.price * item.quantity), 0);
    const shipping = subtotal > 100 ? 0 : 9.99;
    const tax = Number((subtotal * 0.08).toFixed(2));
    const total = Number((subtotal + shipping + tax).toFixed(2));

    const orderId = `ORD-${Math.floor(100000 + Math.random() * 900000)}`;

    const newOrder = {
      id: orderId,
      userId: req.user.id,
      customerName: req.user.name,
      customerEmail: req.user.email,
      items,
      shippingAddress,
      paymentMethod,
      paymentStatus: 'Paid',
      subtotal: Number(subtotal.toFixed(2)),
      shipping,
      tax,
      total,
      orderStatus: 'Processing',
      trackingNumber: `TRK${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
      estimatedDelivery: new Date(Date.now() + 86400000 * 4).toISOString().split('T')[0],
      createdAt: new Date().toISOString()
    };

    const db = getDb();
    db.orders.unshift(newOrder);

    // Clear user cart upon successful checkout
    db.carts[req.user.id] = [];
    saveDb();

    res.status(201).json({
      success: true,
      message: 'Order placed successfully',
      data: newOrder
    });
  } catch (err) {
    next(err);
  }
};

const getMyOrders = (req, res, next) => {
  try {
    const db = getDb();
    const orders = db.orders.filter(o => o.userId === req.user.id);
    res.status(200).json({
      success: true,
      count: orders.length,
      data: orders
    });
  } catch (err) {
    next(err);
  }
};

const getOrderById = (req, res, next) => {
  try {
    const db = getDb();
    const order = db.orders.find(o => o.id === req.params.id && (o.userId === req.user.id || req.user.role === 'admin'));
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }
    res.status(200).json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
};

module.exports = { createOrder, getMyOrders, getOrderById };
