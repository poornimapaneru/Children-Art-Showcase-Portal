const ChildProfile = require('../models/ChildProfile');

// Create Child Profile
const createChildProfile = async (req, res) => {
    try {
        const { displayName, ageGroup, interests } = req.body;

        if (!displayName || !ageGroup) {
            return res.status(400).json({
                success: false,
                message: 'Display name and age group are required.'
            });
        }

        const childProfile = await ChildProfile.create({
            parent: req.user._id,
            displayName,
            ageGroup,
            interests: Array.isArray(interests) ? interests : []
        });

        res.status(201).json({
            success: true,
            message: 'Child profile created successfully.',
            childProfile
        });

    } catch (error) {
        console.error('Create Child Profile Error:', error);

        res.status(500).json({
            success: false,
            message: 'Unable to create child profile.'
        });
    }
};

// Get Logged-in Parent's Child Profiles
const getMyChildProfiles = async (req, res) => {
    try {
        const childProfiles = await ChildProfile.find({
            parent: req.user._id
        }).sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: childProfiles.length,
            childProfiles
        });

    } catch (error) {
        console.error('Fetch Child Profiles Error:', error);

        res.status(500).json({
            success: false,
            message: 'Unable to fetch child profiles.'
        });
    }
};

// Update Child Profile
const updateChildProfile = async (req, res) => {
    try {
        const { displayName, ageGroup, interests } = req.body;

        const childProfile = await ChildProfile.findOne({
            _id: req.params.id,
            parent: req.user._id
        });

        if (!childProfile) {
            return res.status(404).json({
                success: false,
                message: 'Child profile not found.'
            });
        }

        if (displayName !== undefined) {
            childProfile.displayName = displayName;
        }

        if (ageGroup !== undefined) {
            childProfile.ageGroup = ageGroup;
        }

        if (interests !== undefined) {
            childProfile.interests = Array.isArray(interests)
                ? interests
                : [];
        }

        await childProfile.save();

        res.status(200).json({
            success: true,
            message: 'Child profile updated successfully.',
            childProfile
        });

    } catch (error) {
        console.error('Update Child Profile Error:', error);

        res.status(500).json({
            success: false,
            message: 'Unable to update child profile.'
        });
    }
};

// Delete Child Profile
const deleteChildProfile = async (req, res) => {
    try {
        const childProfile = await ChildProfile.findOneAndDelete({
            _id: req.params.id,
            parent: req.user._id
        });

        if (!childProfile) {
            return res.status(404).json({
                success: false,
                message: 'Child profile not found.'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Child profile deleted successfully.'
        });

    } catch (error) {
        console.error('Delete Child Profile Error:', error);

        res.status(500).json({
            success: false,
            message: 'Unable to delete child profile.'
        });
    }
};

module.exports = {
    createChildProfile,
    getMyChildProfiles,
    updateChildProfile,
    deleteChildProfile
};