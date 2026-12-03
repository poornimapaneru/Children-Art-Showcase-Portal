const mongoose = require('mongoose');

const artworkSchema = new mongoose.Schema(
    {
        parent: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },

        childProfile: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'ChildProfile',
            required: true
        },

        title: {
            type: String,
            required: [true, 'Artwork title is required'],
            trim: true,
            maxlength: 100
        },

        description: {
            type: String,
            trim: true,
            maxlength: 1000
        },

        category: {
            type: String,
            required: true,
            enum: ['Drawing', 'Painting', 'Craft']
        },

        ageGroup: {
            type: String,
            required: true,
            enum: [
                'Under 5',
                '5-7 years',
                '8-10 years',
                '11-13 years',
                '14-17 years'
            ]
        },

        image: {
            url: {
                type: String,
                required: true
            },
            publicId: {
                type: String,
                required: true
            }
        },

        status: {
            type: String,
            enum: ['pending', 'approved', 'rejected'],
            default: 'pending'
        },

        rejectionReason: {
            type: String,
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
        },

        likes: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        }],

        isFeatured: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true
    }
);

artworkSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model('Artwork', artworkSchema);