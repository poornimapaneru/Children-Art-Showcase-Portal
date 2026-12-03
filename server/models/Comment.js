const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema(
    {
        parent: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },

        targetType: {
            type: String,
            enum: ['Artwork', 'Discussion'],
            required: true
        },

        targetId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true
        },

        content: {
            type: String,
            required: true,
            trim: true,
            maxlength: 1000
        },

        status: {
            type: String,
            enum: ['pending', 'approved', 'rejected'],
            default: 'pending'
        }
    },
    {
        timestamps: true
    }
);

commentSchema.index({ targetType: 1, targetId: 1, status: 1 });

module.exports = mongoose.model('Comment', commentSchema);