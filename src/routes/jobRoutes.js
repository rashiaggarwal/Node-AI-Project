const express = require('express');
const { authenticate } = require('../middleware/authMiddleware');
const { getJobStatus } = require('../controllers/jobController');
const { streamJobEvents } = require('../controllers/streamController');

const router = express.Router();

router.get('/:jobId', authenticate, getJobStatus);
router.get('/:jobId/stream', authenticate, streamJobEvents);

module.exports = router;