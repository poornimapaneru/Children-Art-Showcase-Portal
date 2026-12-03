const mongoose = require('mongoose');

const discussionSchema = new mongoose.Schema(
    {
        parent: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },

        title: {
            type: String,
            required: true,
            trim: true,
            maxlength: 150
        },

        content: {
            type: String,
            required: true,
            trim: true,
            maxlength: 3000
        },

        topic: {
            type: String,
            required: true,
            enum: [
                'Art Ideas',
                'Creative Activities',
                'Parenting Tips',
                'Learning Resources',
                'General Discussion'
            ]
        },

        status: {
            type: String,
            enum: ['pending', 'approved', 'rejected'],
            default: 'pending'
        },

        reviewedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            default: null
        },

        reviewedAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

discussionSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model('Discussion', discussionSchema);