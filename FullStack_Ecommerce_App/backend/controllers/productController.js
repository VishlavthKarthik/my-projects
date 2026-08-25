const { getDb, saveDb } = require('../config/db');

const getProducts = (req, res, next) => {
  try {
    const db = getDb();
    let products = [...db.products];
    const { category, search, minPrice, maxPrice, rating, sort, featured, page = 1, limit = 12 } = req.query;

    if (category && category !== 'All') {
      products = products.filter(p => p.category.toLowerCase() === category.toLowerCase());
    }

    if (search) {
      const q = search.toLowerCase();
      products = products.filter(p => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q) || p.category.toLowerCase().includes(q));
    }

    if (minPrice) {
      products = products.filter(p => (p.discountPrice || p.price) >= Number(minPrice));
    }

    if (maxPrice) {
      products = products.filter(p => (p.discountPrice || p.price) <= Number(maxPrice));
    }

    if (rating) {
      products = products.filter(p => p.rating >= Number(rating));
    }

    if (featured === 'true') {
      products = products.filter(p => p.featured);
    }

    // Sorting
    if (sort === 'price_asc') {
      products.sort((a, b) => (a.discountPrice || a.price) - (b.discountPrice || b.price));
    } else if (sort === 'price_desc') {
      products.sort((a, b) => (b.discountPrice || b.price) - (a.discountPrice || a.price));
    } else if (sort === 'rating') {
      products.sort((a, b) => b.rating - a.rating);
    } else if (sort === 'newest') {
      products.sort((a, b) => b.id - a.id);
    }

    const total = products.length;
    const pageNum = Number(page);
    const limitNum = Number(limit);
    const startIdx = (pageNum - 1) * limitNum;
    const paginated = products.slice(startIdx, startIdx + limitNum);

    // Get categories with count
    const categoriesMap = {};
    db.products.forEach(p => {
      categoriesMap[p.category] = (categoriesMap[p.category] || 0) + 1;
    });

    res.status(200).json({
      success: true,
      count: paginated.length,
      total,
      totalPages: Math.ceil(total / limitNum) || 1,
      currentPage: pageNum,
      categories: categoriesMap,
      data: paginated
    });
  } catch (err) {
    next(err);
  }
};

const getProductById = (req, res, next) => {
  try {
    const db = getDb();
    const product = db.products.find(p => p.id === Number(req.params.id));
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const reviews = db.reviews.filter(r => r.productId === product.id);
    const related = db.products.filter(p => p.category === product.category && p.id !== product.id).slice(0, 4);

    res.status(200).json({
      success: true,
      data: {
        ...product,
        reviews,
        related
      }
    });
  } catch (err) {
    next(err);
  }
};

const addReview = (req, res, next) => {
  try {
    const { rating, comment } = req.body;
    const productId = Number(req.params.id);
    const db = getDb();

    const product = db.products.find(p => p.id === productId);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

    const newReview = {
      id: Date.now(),
      productId,
      userId: req.user.id,
      userName: req.user.name,
      rating: Number(rating) || 5,
      comment: comment || '',
      createdAt: new Date().toISOString()
    };

    db.reviews.push(newReview);

    // Update product rating
    const prodReviews = db.reviews.filter(r => r.productId === productId);
    const avg = prodReviews.reduce((sum, r) => sum + r.rating, 0) / prodReviews.length;
    product.rating = Number(avg.toFixed(1));
    product.reviewCount = prodReviews.length;

    saveDb();

    res.status(201).json({
      success: true,
      message: 'Review submitted successfully',
      data: newReview
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getProducts, getProductById, addReview };
