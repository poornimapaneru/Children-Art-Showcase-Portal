const express = require('express');
const router = express.Router();

const {
    createComment,
    getApprovedComments
} = require('../controllers/commentController');

const { protect } = require('../middleware/authMiddleware');

// Get approved comments
router.get('/', getApprovedComments);

// Submit a comment (parent login required)
router.post('/', protect, createComment);

module.exports = router;