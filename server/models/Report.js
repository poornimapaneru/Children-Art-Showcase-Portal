const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema(
    {
        reporter: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },

        contentType: {
            type: String,
            enum: ['Artwork', 'Discussion', 'Comment'],
            required: true
        },

        contentId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true
        },

        reason: {
            type: String,
            required: true,
            enum: [
                'Inappropriate Content',
                'Bullying or Harassment',
                'Privacy Concern',
                'Spam',
                'Other'
            ]
        },

        description: {
            type: String,
            trim: true,
            maxlength: 1000,
            default: ''
        },

        status: {
            type: String,
            enum: ['pending', 'reviewed', 'resolved', 'dismissed'],
            default: 'pending'
        },

        adminNote: {
            type: String,
            maxlength: 1000,
            default: ''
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

reportSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model('Report', reportSchema);