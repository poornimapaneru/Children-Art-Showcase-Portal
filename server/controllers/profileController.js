const User = require('../models/User');

// Get Logged-in Parent Profile
const getMyProfile = async (req, res) => {
    try {
        if (req.user.role !== 'parent') {
            return res.status(403).json({
                success: false,
                message: 'Only parent accounts can access this profile.'
            });
        }

        const user = await User.findById(req.user._id).select(
            'name email role location profileImage createdAt'
        );

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Parent profile not found.'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Profile fetched successfully.',
            profile: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                city: user.location?.city || '',
                state: user.location?.state || '',
                profileImage: user.profileImage,
                createdAt: user.createdAt
            }
        });

    } catch (error) {
        console.error('Get Profile Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to fetch profile.'
        });
    }
};


// Update Logged-in Parent Profile
const updateMyProfile = async (req, res) => {
    try {
        if (req.user.role !== 'parent') {
            return res.status(403).json({
                success: false,
                message: 'Only parent accounts can update this profile.'
            });
        }

        const { name, city, state } = req.body;

        const user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Parent profile not found.'
            });
        }

        let hasChanges = false;

        if (name !== undefined) {
            if (typeof name !== 'string' || !name.trim()) {
                return res.status(400).json({
                    success: false,
                    message: 'Name cannot be empty.'
                });
            }

            user.name = name.trim();
            hasChanges = true;
        }

        if (city !== undefined) {
            user.location.city = city.trim();
            hasChanges = true;
        }

        if (state !== undefined) {
            user.location.state = state.trim();
            hasChanges = true;
        }

        if (!hasChanges) {
            return res.status(400).json({
                success: false,
                message: 'Please provide at least one field to update.'
            });
        }

        await user.save();

        return res.status(200).json({
            success: true,
            message: 'Profile updated successfully.',
            profile: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                city: user.location?.city || '',
                state: user.location?.state || '',
                profileImage: user.profileImage,
                createdAt: user.createdAt
            }
        });

    } catch (error) {
        console.error('Update Profile Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to update profile.'
        });
    }
};


module.exports = {
    getMyProfile,
    updateMyProfile
};