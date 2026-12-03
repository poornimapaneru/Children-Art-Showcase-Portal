const mongoose = require('mongoose');

const User = require('../models/User');
const Artwork = require('../models/Artwork');
const Discussion = require('../models/Discussion');
const Comment = require('../models/Comment');
const Report = require('../models/Report');


// Get all pending content for admin review
const getPendingContent = async (req, res) => {
    try {
        const [artworks, discussions, comments] = await Promise.all([
            Artwork.find({ status: 'pending' })
                .populate('parent', 'name email')
                .populate('childProfile', 'displayName ageGroup')
                .sort({ createdAt: -1 }),

            Discussion.find({ status: 'pending' })
                .populate('parent', 'name email')
                .sort({ createdAt: -1 }),

            Comment.find({ status: 'pending' })
                .populate('parent', 'name email')
                .sort({ createdAt: -1 })
        ]);

        res.status(200).json({
            success: true,
            pendingContent: {
                artworks,
                discussions,
                comments
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Unable to fetch pending content.'
        });
    }
};


// Approve or reject artwork
const reviewArtwork = async (req, res) => {
    try {
        const { status, rejectionReason } = req.body;
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid artwork ID.'
            });
        }

        if (!['approved', 'rejected'].includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Status must be approved or rejected.'
            });
        }

        if (status === 'rejected' && !rejectionReason?.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a rejection reason.'
            });
        }

        const artwork = await Artwork.findByIdAndUpdate(
            id,
            {
                status,
                rejectionReason: status === 'rejected' ? rejectionReason.trim() : '',
                reviewedBy: req.user._id,
                reviewedAt: new Date()
            },
            { new: true, runValidators: true }
        );

        if (!artwork) {
            return res.status(404).json({
                success: false,
                message: 'Artwork not found.'
            });
        }

        res.status(200).json({
            success: true,
            message: `Artwork ${status} successfully.`,
            artwork
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Unable to review artwork.'
        });
    }
};


// Approve or reject discussion
const reviewDiscussion = async (req, res) => {
    try {
        const { status } = req.body;
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid discussion ID.'
            });
        }

        if (!['approved', 'rejected'].includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Status must be approved or rejected.'
            });
        }

        const discussion = await Discussion.findByIdAndUpdate(
            id,
            {
                status,
                reviewedBy: req.user._id,
                reviewedAt: new Date()
            },
            { new: true, runValidators: true }
        );

        if (!discussion) {
            return res.status(404).json({
                success: false,
                message: 'Discussion not found.'
            });
        }

        res.status(200).json({
            success: true,
            message: `Discussion ${status} successfully.`,
            discussion
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Unable to review discussion.'
        });
    }
};


// Approve or reject comment
const reviewComment = async (req, res) => {
    try {
        const { status } = req.body;
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid comment ID.'
            });
        }

        if (!['approved', 'rejected'].includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Status must be approved or rejected.'
            });
        }

        const comment = await Comment.findByIdAndUpdate(
            id,
            { status },
            { new: true, runValidators: true }
        );

        if (!comment) {
            return res.status(404).json({
                success: false,
                message: 'Comment not found.'
            });
        }

        res.status(200).json({
            success: true,
            message: `Comment ${status} successfully.`,
            comment
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Unable to review comment.'
        });
    }
};


// Get all reports
const getAllReports = async (req, res) => {
    try {
        const reports = await Report.find()
            .populate('reporter', 'name email')
            .populate('reviewedBy', 'name email')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: reports.length,
            reports
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Unable to fetch reports.'
        });
    }
};


// Update report status
const updateReportStatus = async (req, res) => {
    try {
        const { status, adminNote } = req.body;
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid report ID.'
            });
        }

        const allowedStatuses = ['reviewed', 'resolved', 'dismissed'];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid report status.'
            });
        }

        const report = await Report.findByIdAndUpdate(
            id,
            {
                status,
                adminNote: adminNote || '',
                reviewedBy: req.user._id,
                reviewedAt: new Date()
            },
            { new: true, runValidators: true }
        );

        if (!report) {
            return res.status(404).json({
                success: false,
                message: 'Report not found.'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Report status updated successfully.',
            report
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Unable to update report.'
        });
    }
};


// Get all registered users
const getAllUsers = async (req, res) => {
    try {
        const users = await User.find()
            .select('-password')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: users.length,
            users
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Unable to fetch users.'
        });
    }
};


// Activate or deactivate a user account
const updateUserStatus = async (req, res) => {
    try {
        const { isActive } = req.body;
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid user ID.'
            });
        }

        if (typeof isActive !== 'boolean') {
            return res.status(400).json({
                success: false,
                message: 'isActive must be true or false.'
            });
        }

        if (id === req.user._id.toString()) {
            return res.status(400).json({
                success: false,
                message: 'You cannot deactivate your own admin account.'
            });
        }

        const user = await User.findByIdAndUpdate(
            id,
            { isActive },
            { new: true, runValidators: true }
        ).select('-password');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found.'
            });
        }

        res.status(200).json({
            success: true,
            message: `User account ${isActive ? 'activated' : 'deactivated'} successfully.`,
            user
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Unable to update user account.'
        });
    }
};


// Get platform analytics
const getAdminAnalytics = async (req, res) => {
    try {
        const [
            totalUsers,
            totalParents,
            activeUsers,
            totalArtworks,
            approvedArtworks,
            pendingArtworks,
            rejectedArtworks,
            totalDiscussions,
            approvedDiscussions,
            pendingDiscussions,
            totalComments,
            pendingComments,
            totalReports,
            pendingReports,
            resolvedReports
        ] = await Promise.all([
            User.countDocuments(),
            User.countDocuments({ role: 'parent' }),
            User.countDocuments({ isActive: true }),
            Artwork.countDocuments(),
            Artwork.countDocuments({ status: 'approved' }),
            Artwork.countDocuments({ status: 'pending' }),
            Artwork.countDocuments({ status: 'rejected' }),
            Discussion.countDocuments(),
            Discussion.countDocuments({ status: 'approved' }),
            Discussion.countDocuments({ status: 'pending' }),
            Comment.countDocuments(),
            Comment.countDocuments({ status: 'pending' }),
            Report.countDocuments(),
            Report.countDocuments({ status: 'pending' }),
            Report.countDocuments({ status: 'resolved' })
        ]);

        res.status(200).json({
            success: true,
            analytics: {
                users: {
                    total: totalUsers,
                    parents: totalParents,
                    active: activeUsers
                },
                artworks: {
                    total: totalArtworks,
                    approved: approvedArtworks,
                    pending: pendingArtworks,
                    rejected: rejectedArtworks
                },
                discussions: {
                    total: totalDiscussions,
                    approved: approvedDiscussions,
                    pending: pendingDiscussions
                },
                comments: {
                    total: totalComments,
                    pending: pendingComments
                },
                reports: {
                    total: totalReports,
                    pending: pendingReports,
                    resolved: resolvedReports
                }
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Unable to fetch admin analytics.'
        });
    }
};


module.exports = {
    getPendingContent,
    reviewArtwork,
    reviewDiscussion,
    reviewComment,
    getAllReports,
    updateReportStatus,
    getAllUsers,
    updateUserStatus,
    getAdminAnalytics
};