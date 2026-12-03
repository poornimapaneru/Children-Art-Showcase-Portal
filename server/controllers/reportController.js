const mongoose = require('mongoose');

const Report = require('../models/Report');
const Artwork = require('../models/Artwork');
const Discussion = require('../models/Discussion');
const Comment = require('../models/Comment');

// Create a new content report
const createReport = async (req, res) => {
    try {
        const { contentType, contentId, reason, description } = req.body;

        if (req.user.role !== 'parent') {
            return res.status(403).json({
                success: false,
                message: 'Only parent accounts can report content.'
            });
        }

        if (!contentType || !contentId || !reason) {
            return res.status(400).json({
                success: false,
                message: 'Content type, content ID and reason are required.'
            });
        }

        const allowedTypes = ['Artwork', 'Discussion', 'Comment'];

        const allowedReasons = [
            'Inappropriate Content',
            'Bullying or Harassment',
            'Privacy Concern',
            'Spam',
            'Other'
        ];

        if (!allowedTypes.includes(contentType)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid content type.'
            });
        }

        if (!allowedReasons.includes(reason)) {
            return res.status(400).json({
                success: false,
                message: 'Please select a valid report reason.'
            });
        }

        if (!mongoose.Types.ObjectId.isValid(contentId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid content ID.'
            });
        }

        let target;

        if (contentType === 'Artwork') {
            target = await Artwork.findOne({
                _id: contentId,
                status: 'approved'
            });
        } else if (contentType === 'Discussion') {
            target = await Discussion.findOne({
                _id: contentId,
                status: 'approved'
            });
        } else {
            target = await Comment.findOne({
                _id: contentId,
                status: 'approved'
            });
        }

        if (!target) {
            return res.status(404).json({
                success: false,
                message: 'Content not found or not available.'
            });
        }

        // Prevent duplicate pending reports from the same parent
        const existingReport = await Report.findOne({
            reporter: req.user._id,
            contentType,
            contentId,
            status: 'pending'
        });

        if (existingReport) {
            return res.status(409).json({
                success: false,
                message: 'You have already reported this content.'
            });
        }

        const report = await Report.create({
            reporter: req.user._id,
            contentType,
            contentId,
            reason,
            description: description ? description.trim() : '',
            status: 'pending'
        });

        res.status(201).json({
            success: true,
            message: 'Report submitted successfully. Our admin team will review it.',
            report
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Unable to submit report.'
        });
    }
};


// Get reports submitted by the logged-in parent
const getMyReports = async (req, res) => {
    try {
        const reports = await Report.find({
            reporter: req.user._id
        }).sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: reports.length,
            reports
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Unable to fetch your reports.'
        });
    }
};


module.exports = {
    createReport,
    getMyReports
};