const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const { USER_ROLES } = require('../config/constants');

/**
 * @desc    Register a new student or organizer account
 * @route   POST /api/auth/register
 * @access  Public
 */
const registerUser = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;
    const normalizedEmail = String(email).trim().toLowerCase();

    // Prevent duplicate registrations with a clear 409 Conflict message.
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      const error = new Error('An account with this email address already exists.');
      error.statusCode = 409;
      return next(error);
    }

    // Default to "student" when no role is specified; password hashing happens in User pre-save hook.
    const user = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      password,
      role: role || USER_ROLES.STUDENT,
    });

    const token = generateToken(user._id, user.role);

    return res.status(201).json({
      success: true,
      message: 'Account created successfully.',
      token,
      user: user.toSafeObject(),
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Authenticate user and return JWT
 * @route   POST /api/auth/login
 * @access  Public
 */
const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = String(email).trim().toLowerCase();

    // Explicitly select password because User schema hides it by default.
    const user = await User.findOne({ email: normalizedEmail }).select('+password');

    // Use the same generic error for unknown email and wrong password to prevent account enumeration.
    if (!user || !(await user.matchPassword(password))) {
      const error = new Error('Invalid email or password.');
      error.statusCode = 401;
      return next(error);
    }

    const token = generateToken(user._id, user.role);

    return res.status(200).json({
      success: true,
      message: 'Logged in successfully.',
      token,
      user: user.toSafeObject(),
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Log out the current user
 * @route   POST /api/auth/logout
 * @access  Public (stateless JWT logout confirmation)
 */
const logoutUser = (req, res) => {
  // JWT authentication is stateless; client discards the token from localStorage.
  // Exposing a dedicated endpoint keeps the API contract explicit and extensible for token blacklisting.
  return res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  });
};

/**
 * @desc    Fetch the currently authenticated user's profile
 * @route   GET /api/auth/me
 * @access  Private
 */
const getMe = async (req, res) => {
  return res.status(200).json({
    success: true,
    user: req.user.toSafeObject(),
  });
};

module.exports = {
  registerUser,
  loginUser,
  logoutUser,
  getMe,
};
