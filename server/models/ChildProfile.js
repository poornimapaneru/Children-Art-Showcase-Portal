const mongoose = require('mongoose');

const childProfileSchema = new mongoose.Schema(
    {
        parent: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },

        displayName: {
            type: String,
            required: [true, 'Child display name is required'],
            trim: true,
            maxlength: 40
        },

        ageGroup: {
            type: String,
            required: [true, 'Age group is required'],
            enum: [
                'Under 5',
                '5-7 years',
                '8-10 years',
                '11-13 years',
                '14-17 years'
            ]
        },

        interests: [{
            type: String,
            trim: true
        }]
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model('ChildProfile', childProfileSchema);