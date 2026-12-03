const Artwork = require('../models/Artwork');
const ChildProfile = require('../models/ChildProfile');
const cloudinary = require('../config/cloudinary');

// Upload image to Cloudinary
const uploadToCloudinary = (file) => {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            {
                folder: 'children-art-showcase/artworks',
                resource_type: 'image'
            },
            (error, result) => {
                if (error) {
                    reject(error);
                } else {
                    resolve(result);
                }
            }
        );

        stream.end(file.buffer);
    });
};

// Upload Artwork
const uploadArtwork = async (req, res) => {
    let uploadedImage;

    try {
        const {
            childProfileId,
            title,
            description,
            category,
            ageGroup
        } = req.body;

        if (
            !childProfileId ||
            !title?.trim() ||
            !category ||
            !ageGroup ||
            !req.file
        ) {
            return res.status(400).json({
                success: false,
                message: 'Child profile, title, category, age group and image are required.'
            });
        }

        if (!['Drawing', 'Painting', 'Craft'].includes(category)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid artwork category.'
            });
        }

        const childProfile = await ChildProfile.findOne({
            _id: childProfileId,
            parent: req.user._id
        });

        if (!childProfile) {
            return res.status(404).json({
                success: false,
                message: 'Child profile not found or access denied.'
            });
        }

        if (childProfile.ageGroup !== ageGroup) {
            return res.status(400).json({
                success: false,
                message: 'Selected age group does not match the child profile.'
            });
        }

        uploadedImage = await uploadToCloudinary(req.file);

        const artwork = await Artwork.create({
            parent: req.user._id,
            childProfile: childProfile._id,
            title: title.trim(),
            description: description?.trim() || '',
            category,
            ageGroup,
            image: {
                url: uploadedImage.secure_url,
                publicId: uploadedImage.public_id
            },
            status: 'pending'
        });

        return res.status(201).json({
            success: true,
            message: 'Artwork uploaded successfully. It is waiting for admin approval.',
            artwork
        });

    } catch (error) {
        if (uploadedImage?.public_id) {
            await cloudinary.uploader.destroy(uploadedImage.public_id)
                .catch(() => {});
        }

        console.error('Artwork Upload Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Artwork upload failed.'
        });
    }
};

// Get Approved Artwork Gallery
const getApprovedArtworks = async (req, res) => {
    try {
        const artworks = await Artwork.find({
            status: 'approved'
        })
            .populate('childProfile', 'displayName ageGroup')
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: artworks.length,
            artworks
        });

    } catch (error) {
        console.error('Gallery Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to load artwork gallery.'
        });
    }
};

// Get Logged-in Parent's Artworks
const getMyArtworks = async (req, res) => {
    try {
        const artworks = await Artwork.find({
            parent: req.user._id
        })
            .populate('childProfile', 'displayName ageGroup')
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: artworks.length,
            artworks
        });

    } catch (error) {
        console.error('My Artworks Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to load your artworks.'
        });
    }
};

module.exports = {
    uploadArtwork,
    getApprovedArtworks,
    getMyArtworks
};