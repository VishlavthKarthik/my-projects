const { getDb, saveDb } = require('../config/db');

const getDashboardStats = (req, res, next) => {
  try {
    const db = getDb();
    const totalSales = db.orders.reduce((sum, o) => sum + (o.paymentStatus === 'Paid' ? o.total : 0), 0);
    const totalOrders = db.orders.length;
    const totalCustomers = db.users.filter(u => u.role === 'customer').length;
    const totalProducts = db.products.length;
    const lowStockProducts = db.products.filter(p => p.stock < 15);

    res.status(200).json({
      success: true,
      data: {
        totalSales: Number(totalSales.toFixed(2)),
        totalOrders,
        totalCustomers,
        totalProducts,
        lowStockCount: lowStockProducts.length,
        recentOrders: db.orders.slice(0, 5),
        lowStockProducts
      }
    });
  } catch (err) {
    next(err);
  }
};

const createProduct = (req, res, next) => {
  try {
    const { name, description, category, price, discountPrice, stock, image, specs } = req.body;
    if (!name || !category || !price) {
      return res.status(400).json({ success: false, message: 'Name, category and price are required' });
    }

    const db = getDb();
    const newProduct = {
      id: Date.now(),
      name,
      description: description || '',
      category,
      price: Number(price),
      discountPrice: discountPrice ? Number(discountPrice) : null,
      rating: 5.0,
      reviewCount: 0,
      stock: Number(stock) || 10,
      featured: false,
      image: image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80',
      specs: specs || {}
    };

    db.products.unshift(newProduct);
    saveDb();

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: newProduct
    });
  } catch (err) {
    next(err);
  }
};

const updateProduct = (req, res, next) => {
  try {
    const db = getDb();
    const product = db.products.find(p => p.id === Number(req.params.id));
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

    Object.assign(product, req.body);
    saveDb();

    res.status(200).json({
      success: true,
      message: 'Product updated successfully',
      data: product
    });
  } catch (err) {
    next(err);
  }
};

const deleteProduct = (req, res, next) => {
  try {
    const db = getDb();
    const idx = db.products.findIndex(p => p.id === Number(req.params.id));
    if (idx === -1) return res.status(404).json({ success: false, message: 'Product not found' });

    db.products.splice(idx, 1);
    saveDb();

    res.status(200).json({ success: true, message: 'Product deleted successfully' });
  } catch (err) {
    next(err);
  }
};

const getAllOrders = (req, res, next) => {
  try {
    const db = getDb();
    res.status(200).json({
      success: true,
      count: db.orders.length,
      data: db.orders
    });
  } catch (err) {
    next(err);
  }
};

const updateOrderStatus = (req, res, next) => {
  try {
    const { status } = req.body;
    const db = getDb();
    const order = db.orders.find(o => o.id === req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    order.orderStatus = status;
    saveDb();

    res.status(200).json({
      success: true,
      message: `Order status updated to ${status}`,
      data: order
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getDashboardStats,
  createProduct,
  updateProduct,
  deleteProduct,
  getAllOrders,
  updateOrderStatus
};
