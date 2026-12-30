const express = require('express');
const router = express.Router();
const {
  listUsers,
  createUser,
  updateUser,
  toggleUserStatus,
  resetUserPassword,
  getUserActivity,
} = require('../controllers/userManagementController');
const { protect } = require('../middleware/auth');

// All user management routes require Admin authentication
router.use(protect);

router.get('/', listUsers);
router.post('/', createUser);
router.put('/:id', updateUser);
router.patch('/:id/status', toggleUserStatus);
router.post('/:id/reset-password', resetUserPassword);
router.get('/:id/activity', getUserActivity);

module.exports = router;

