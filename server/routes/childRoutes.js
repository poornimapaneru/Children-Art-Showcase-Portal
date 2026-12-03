const express = require('express');
const router = express.Router();

const {
    createChildProfile,
    getMyChildProfiles,
    updateChildProfile,
    deleteChildProfile
} = require('../controllers/childController');

const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, createChildProfile);
router.get('/my-profiles', protect, getMyChildProfiles);
router.put('/:id', protect, updateChildProfile);
router.delete('/:id', protect, deleteChildProfile);

module.exports = router;