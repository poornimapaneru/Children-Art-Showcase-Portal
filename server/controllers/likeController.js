const mongoose = require('mongoose');
const Artwork = require('../models/Artwork');

// Like or Unlike an Artwork
const toggleArtworkLike = async (req, res) => {
    try {
        const { artworkId } = req.params;

        if (req.user.role !== 'parent') {
            return res.status(403).json({
                success: false,
                message: 'Only parent accounts can like artwork.'
            });
        }

        if (!mongoose.Types.ObjectId.isValid(artworkId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid artwork ID.'
            });
        }

        const artwork = await Artwork.findOne({
            _id: artworkId,
            status: 'approved'
        });

        if (!artwork) {
            return res.status(404).json({
                success: false,
                message: 'Approved artwork not found.'
            });
        }

        const alreadyLiked = artwork.likes.some(
            (userId) => userId.toString() === req.user._id.toString()
        );

        let updatedArtwork;

        if (alreadyLiked) {
            updatedArtwork = await Artwork.findByIdAndUpdate(
                artworkId,
                { $pull: { likes: req.user._id } },
                { new: true }
            );

            return res.status(200).json({
                success: true,
                message: 'Artwork like removed successfully.',
                liked: false,
                totalLikes: updatedArtwork.likes.length
            });
        }

        updatedArtwork = await Artwork.findByIdAndUpdate(
            artworkId,
            { $addToSet: { likes: req.user._id } },
            { new: true }
        );

        res.status(200).json({
            success: true,
            message: 'Artwork liked successfully.',
            liked: true,
            totalLikes: updatedArtwork.likes.length
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Unable to update artwork like.'
        });
    }
};

module.exports = {
    toggleArtworkLike
};