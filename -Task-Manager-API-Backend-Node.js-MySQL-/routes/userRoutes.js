const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

router.get('/', authorize('admin'), userController.getUsers);
router.put('/profile', userController.updateProfile);

module.exports = router;
