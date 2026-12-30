const express = require('express');
const router = express.Router();
const {
  getCompanies,
  getCompanyById,
  getPublicStats,
  createCompany,
  updateCompany,
  uploadCompanyLogo,
  deleteCompany,
} = require('../controllers/companyController');
const { protect, protectUser } = require('../middleware/auth');
const { uploadLogo } = require('../middleware/upload');
const { validateCompany } = require('../validators/companyValidator');

// Authenticated routes (User or Admin)
router.get('/', protectUser, getCompanies);
router.get('/stats/summary', protectUser, getPublicStats);
router.get('/:id', protectUser, getCompanyById);

// Protected Admin routes
router.post('/upload-logo', protect, uploadLogo.single('logo'), uploadCompanyLogo);
router.post('/:id/logo', protect, uploadLogo.single('logo'), uploadCompanyLogo);
router.post('/', protect, validateCompany, createCompany);
router.put('/:id', protect, updateCompany);
router.delete('/:id', protect, deleteCompany);

module.exports = router;
