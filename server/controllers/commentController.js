const mongoose = require('mongoose');
const Comment = require('../models/Comment');
const Artwork = require('../models/Artwork');
const Discussion = require('../models/Discussion');

// Create a new comment
const createComment = async (req, res) => {
    try {
        const { targetType, targetId, content } = req.body;

        if (req.user.role !== 'parent') {
            return res.status(403).json({
                success: false,
                message: 'Only parent accounts can post comments.'
            });
        }

        if (!targetType || !targetId || !content || !content.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Target type, target ID and comment are required.'
            });
        }

        if (!['Artwork', 'Discussion'].includes(targetType)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid comment target type.'
            });
        }

        if (!mongoose.Types.ObjectId.isValid(targetId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid target ID.'
            });
        }

        let target;

        if (targetType === 'Artwork') {
            target = await Artwork.findOne({
                _id: targetId,
                status: 'approved'
            });
        } else {
            target = await Discussion.findOne({
                _id: targetId,
                status: 'approved'
            });
        }

        if (!target) {
            return res.status(404).json({
                success: false,
                message: 'Content not found or not approved.'
            });
        }

        const comment = await Comment.create({
            parent: req.user._id,
            targetType,
            targetId,
            content: content.trim(),
            status: 'pending'
        });

        res.status(201).json({
            success: true,
            message: 'Comment submitted successfully. It will appear after admin approval.',
            comment
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Unable to submit comment.'
        });
    }
};


// Get approved comments for an artwork or discussion
const getApprovedComments = async (req, res) => {
    try {
        const { targetType, targetId } = req.query;

        if (!targetType || !targetId) {
            return res.status(400).json({
                success: false,
                message: 'Target type and target ID are required.'
            });
        }

        if (!['Artwork', 'Discussion'].includes(targetType)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid target type.'
            });
        }

        if (!mongoose.Types.ObjectId.isValid(targetId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid target ID.'
            });
        }

        let target;

        if (targetType === 'Artwork') {
            target = await Artwork.findOne({
                _id: targetId,
                status: 'approved'
            });
        } else {
            target = await Discussion.findOne({
                _id: targetId,
                status: 'approved'
            });
        }

        if (!target) {
            return res.status(404).json({
                success: false,
                message: 'Content not found.'
            });
        }

        const comments = await Comment.find({
            targetType,
            targetId,
            status: 'approved'
        })
            .populate('parent', 'name profileImage')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: comments.length,
            comments
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Unable to fetch comments.'
        });
    }
};


module.exports = {
    createComment,
    getApprovedComments
};