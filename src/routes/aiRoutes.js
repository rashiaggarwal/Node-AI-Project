const express = require('express');
const router = express.Router();
const aiController = require('../controllers/aiController');
const { validateBody, validateAIPrompt } = require('../middlewares/validate');

router.post('/analyze', authenticateToken, aiLimiter, validateBody(validateAIPrompt), aiController.analyzeIntent);

router.get('/stream', authenticateToken, aiController.streamIntent);

module.exports = router;