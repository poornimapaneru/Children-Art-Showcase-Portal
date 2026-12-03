const express = require('express');
const router = express.Router();

const {
    createDiscussion,
    getApprovedDiscussions,
    getMyDiscussions,
    getDiscussionById
} = require('../controllers/discussionController');

const { protect } = require('../middleware/authMiddleware');

// Public route: Get all approved discussions
router.get('/', getApprovedDiscussions);

// Parent protected routes
router.post('/', protect, createDiscussion);
router.get('/my-discussions', protect, getMyDiscussions);

// Get discussion details
router.get('/:id', getDiscussionById);

module.exports = router;