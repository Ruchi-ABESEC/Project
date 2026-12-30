const express = require('express');
const {
  registerUser,
  loginUser,
  logoutUser,
  getMe,
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { validateRegister, validateLogin } = require('../middleware/validateMiddleware');

const router = express.Router();

// POST /api/auth/register — Create a new student or organizer account
router.post('/register', validateRegister, registerUser);

// POST /api/auth/login — Authenticate credentials and issue a signed JWT
router.post('/login', validateLogin, loginUser);

// POST /api/auth/logout — Stateless logout endpoint for client sign-out flow
router.post('/logout', logoutUser);

// GET /api/auth/me — Return the authenticated user's profile (requires valid Bearer token)
router.get('/me', protect, getMe);

module.exports = router;
