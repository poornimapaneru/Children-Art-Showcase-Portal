const express = require('express');

const router = express.Router();

const {
    registerUser,
    loginUser
} = require('../controllers/authController');

// Parent Registration
router.post('/register', registerUser);

// Parent Login
router.post('/login', loginUser);

module.exports = router;