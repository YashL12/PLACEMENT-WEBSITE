const express = require('express');
const router = express.Router();
const {
  login,
  getMe,
  changePassword,
  logout,
  registerDisabled,
} = require('../controllers/authController');
const { protectUser } = require('../middleware/auth');
const { authLimiter } = require('../middleware/rateLimiter');

// Flexible login (Email, Mobile, Enrollment Number, or Admin Username)
router.post('/login', authLimiter, login);

// Public registration is strictly disabled
router.post('/register', registerDisabled);
router.post('/signup', registerDisabled);

// Authenticated account endpoints
router.get('/me', protectUser, getMe);
router.post('/change-password', protectUser, changePassword);
router.post('/logout', protectUser, logout);

module.exports = router;

