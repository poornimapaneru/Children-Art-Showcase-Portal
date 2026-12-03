const express = require('express');
const router = express.Router();

const {
    getMyProfile,
    updateMyProfile
} = require('../controllers/profileController');

const { protect } = require('../middleware/authMiddleware');

// Get Parent Profile
router.get('/me', protect, getMyProfile);

// Update Parent Profile
router.put('/me', protect, updateMyProfile);

module.exports = router;