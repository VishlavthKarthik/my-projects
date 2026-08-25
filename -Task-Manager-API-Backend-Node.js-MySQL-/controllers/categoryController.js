const CategoryModel = require('../models/categoryModel');

const getCategories = async (req, res, next) => {
  try {
    const categories = await CategoryModel.getByUserId(req.user.id);
    res.status(200).json({
      success: true,
      count: categories.length,
      data: categories
    });
  } catch (err) {
    next(err);
  }
};

const createCategory = async (req, res, next) => {
  try {
    const { name, color, icon, description } = req.body;
    const catId = await CategoryModel.create({
      name,
      color,
      icon,
      description,
      user_id: req.user.id
    });
    const category = await CategoryModel.findById(catId);
    res.status(201).json({
      success: true,
      message: 'Category created successfully',
      data: category
    });
  } catch (err) {
    next(err);
  }
};

const updateCategory = async (req, res, next) => {
  try {
    const category = await CategoryModel.update(req.params.id, req.user.id, req.body);
    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found or unauthorized'
      });
    }
    res.status(200).json({
      success: true,
      data: category
    });
  } catch (err) {
    next(err);
  }
};

const deleteCategory = async (req, res, next) => {
  try {
    const success = await CategoryModel.delete(req.params.id, req.user.id);
    if (!success) {
      return res.status(404).json({
        success: false,
        message: 'Category not found or cannot be deleted'
      });
    }
    res.status(200).json({
      success: true,
      message: 'Category deleted successfully'
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory
};
