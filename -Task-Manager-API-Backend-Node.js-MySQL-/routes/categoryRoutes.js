const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/categoryController');
const { authenticate } = require('../middleware/auth');
const validate = require('../middleware/validate');

router.use(authenticate);

router.route('/')
  .get(categoryController.getCategories)
  .post(validate({
    name: { required: true, type: 'string', minLength: 1 }
  }), categoryController.createCategory);

router.route('/:id')
  .put(categoryController.updateCategory)
  .delete(categoryController.deleteCategory);

module.exports = router;
