const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { authLimiter } = require('../middleware/rateLimiter');

router.post('/register', authLimiter, validate({
  username: { required: true, type: 'string', minLength: 3 },
  email: { required: true, email: true },
  password: { required: true, minLength: 6 },
  full_name: { required: true, type: 'string' }
}), authController.register);

router.post('/login', authLimiter, validate({
  email: { required: true, email: true },
  password: { required: true }
}), authController.login);

router.get('/me', authenticate, authController.getMe);
router.put('/change-password', authenticate, validate({
  currentPassword: { required: true },
  newPassword: { required: true, minLength: 6 }
}), authController.updatePassword);

module.exports = router;
