const express = require('express');
const router = express.Router();

const {
    getPendingContent,
    reviewArtwork,
    reviewDiscussion,
    reviewComment,
    getAllReports,
    updateReportStatus,
    getAllUsers,
    updateUserStatus,
    getAdminAnalytics
} = require('../controllers/adminController');

const { protect, adminOnly } = require('../middleware/authMiddleware');

// All routes below require admin authentication
router.use(protect, adminOnly);

// Dashboard analytics
router.get('/analytics', getAdminAnalytics);

// Pending content moderation
router.get('/pending-content', getPendingContent);

// Artwork approval and rejection
router.patch('/artworks/:id/review', reviewArtwork);

// Discussion approval and rejection
router.patch('/discussions/:id/review', reviewDiscussion);

// Comment approval and rejection
router.patch('/comments/:id/review', reviewComment);

// Report management
router.get('/reports', getAllReports);
router.patch('/reports/:id/status', updateReportStatus);

// User management
router.get('/users', getAllUsers);
router.patch('/users/:id/status', updateUserStatus);

module.exports = router;