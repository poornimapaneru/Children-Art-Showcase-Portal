const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Parent name is required'],
            trim: true,
            maxlength: 60
        },

        email: {
            type: String,
            required: [true, 'Email is required'],
            unique: true,
            lowercase: true,
            trim: true
        },

        password: {
            type: String,
            required: [true, 'Password is required'],
            minlength: 8,
            select: false
        },

        role: {
            type: String,
            enum: ['parent', 'admin'],
            default: 'parent'
        },

        location: {
            city: {
                type: String,
                trim: true,
                maxlength: 60
            },
            state: {
                type: String,
                trim: true,
                maxlength: 60
            }
        },

        profileImage: {
            type: String,
            default: ''
        },

        isActive: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model('User', userSchema);