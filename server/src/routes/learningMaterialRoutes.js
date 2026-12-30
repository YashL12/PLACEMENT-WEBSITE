const express = require('express');
const router = express.Router();
const {
  getLearningMaterials,
  getLearningMaterialById,
  createLearningMaterial,
  updateLearningMaterial,
  deleteLearningMaterial,
  downloadLearningMaterial,
} = require('../controllers/learningMaterialController');
const { protect, protectUser } = require('../middleware/auth');
const { upload } = require('../middleware/upload');

// Authenticated routes (User or Admin)
router.get('/', protectUser, getLearningMaterials);
router.get('/:id', protectUser, getLearningMaterialById);
router.get('/:id/download', protectUser, downloadLearningMaterial);

// Protected Admin routes
router.post('/', protect, upload.single('file'), createLearningMaterial);
router.put('/:id', protect, upload.single('file'), updateLearningMaterial);
router.delete('/:id', protect, deleteLearningMaterial);

module.exports = router;
