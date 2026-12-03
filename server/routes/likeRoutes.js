const express = require('express');
const router = express.Router();

const { toggleArtworkLike } = require('../controllers/likeController');
const { protect } = require('../middleware/authMiddleware');

// Like or Unlike an approved artwork
router.post('/:artworkId', protect, toggleArtworkLike);

module.exports = router;