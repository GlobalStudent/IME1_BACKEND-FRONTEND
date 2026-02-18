const express = require('express');
const router = express.Router();
const { register, login, createUser } = require('../controllers/authController');
const { protect, requireAdmin } = require('../middleware/auth');

// Public routes
router.post('/register', register);
router.post('/login', login);

// Admin only - create user (admin or user type)
router.post('/users', protect, requireAdmin, createUser);

module.exports = router;
