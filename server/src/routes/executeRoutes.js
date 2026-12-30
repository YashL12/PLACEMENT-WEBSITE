const express = require('express');
const router = express.Router();
const executeCode = require('../controllers/executeController');
const { protectUser } = require('../middleware/auth');

// POST /api/execute — proxy code execution to external provider (Authenticated)
router.post('/', protectUser, executeCode);
router.post('/', executeCode);

module.exports = router;
