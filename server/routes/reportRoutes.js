const express = require('express');
const router = express.Router();

const {
    createReport,
    getMyReports
} = require('../controllers/reportController');

const { protect } = require('../middleware/authMiddleware');

// Submit a report
router.post('/', protect, createReport);

// Get reports submitted by logged-in parent
router.get('/my-reports', protect, getMyReports);

module.exports = router;