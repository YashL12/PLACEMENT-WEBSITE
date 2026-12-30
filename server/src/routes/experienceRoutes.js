const express = require('express');
const router = express.Router();
const {
  getExperiences,
  getExperienceById,
  createExperience,
  updateExperience,
  deleteExperience,
} = require('../controllers/experienceController');
const { protect, protectUser } = require('../middleware/auth');

// Authenticated routes (User or Admin)
router.get('/', protectUser, getExperiences);
router.get('/:id', protectUser, getExperienceById);

// Protected Admin routes
router.post('/', protect, createExperience);
router.put('/:id', protect, updateExperience);
router.delete('/:id', protect, deleteExperience);

module.exports = router;
