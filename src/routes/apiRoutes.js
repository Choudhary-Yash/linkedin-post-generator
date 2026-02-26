const express = require('express');
const router = express.Router();
const { generatePost } = require('../controllers/generatorController');
const { apiLimiter, generationLimiter } = require('../utils/limiter');
const { authMiddleware } = require('../utils/auth');

// Apply general limiter to all API routes
router.use(apiLimiter);

// Protected Routes
router.post('/generate', authMiddleware, generationLimiter, generatePost);

module.exports = router;
