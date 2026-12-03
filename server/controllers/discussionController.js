const Discussion = require('../models/Discussion');

// Create a new discussion
const createDiscussion = async (req, res) => {
    try {
        const { title, content, topic } = req.body;

        if (!title || !content || !topic) {
            return res.status(400).json({
                success: false,
                message: 'Title, content and topic are required.'
            });
        }

        const allowedTopics = [
            'Art Ideas',
            'Creative Activities',
            'Parenting Tips',
            'Learning Resources',
            'General Discussion'
        ];

        if (!allowedTopics.includes(topic)) {
            return res.status(400).json({
                success: false,
                message: 'Please select a valid discussion topic.'
            });
        }

        const discussion = await Discussion.create({
            parent: req.user._id,
            title: title.trim(),
            content: content.trim(),
            topic,
            status: 'pending'
        });

        res.status(201).json({
            success: true,
            message: 'Discussion submitted successfully. It will appear publicly after admin approval.',
            discussion
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Unable to create discussion.'
        });
    }
};


// Get all approved discussions
const getApprovedDiscussions = async (req, res) => {
    try {
        const discussions = await Discussion.find({ status: 'approved' })
            .populate('parent', 'name profileImage')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: discussions.length,
            discussions
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Unable to fetch discussions.'
        });
    }
};


// Get discussions created by logged-in parent
const getMyDiscussions = async (req, res) => {
    try {
        const discussions = await Discussion.find({
            parent: req.user._id
        }).sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: discussions.length,
            discussions
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Unable to fetch your discussions.'
        });
    }
};


// Get one approved discussion by ID
const getDiscussionById = async (req, res) => {
    try {
        const discussion = await Discussion.findOne({
            _id: req.params.id,
            status: 'approved'
        }).populate('parent', 'name profileImage');

        if (!discussion) {
            return res.status(404).json({
                success: false,
                message: 'Discussion not found.'
            });
        }

        res.status(200).json({
            success: true,
            discussion
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Unable to fetch discussion.'
        });
    }
};


module.exports = {
    createDiscussion,
    getApprovedDiscussions,
    getMyDiscussions,
    getDiscussionById
};