const express = require('express');
const router = express.Router();

const {
    uploadArtwork,
    getApprovedArtworks,
    getMyArtworks
} = require('../controllers/artworkController');

const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// Public approved gallery
router.get('/gallery', getApprovedArtworks);

// Parent's own artworks
router.get('/my-artworks', protect, getMyArtworks);

// Upload artwork
router.post(
    '/',
    protect,
    upload.single('image'),
    uploadArtwork
);

module.exports = router;