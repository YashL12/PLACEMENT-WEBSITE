const express = require('express');
const router = express.Router();
const {
  getRounds,
  createRound,
  updateRound,
  deleteRound,
} = require('../controllers/roundController');
const { protect, protectUser } = require('../middleware/auth');

router.get('/', protectUser, getRounds);
router.post('/', protect, createRound);
router.put('/:id', protect, updateRound);
router.delete('/:id', protect, deleteRound);

module.exports = router;
