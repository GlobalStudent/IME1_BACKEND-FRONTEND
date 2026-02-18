const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * @desc    Register - only creates user_type: 'user'
 * @route   POST /api/auth/register
 */
const register = async (req, res) => {
  try {
    const { name, surname, username, password } = req.body;

    if (!name || !surname || !username || !password) {
      return res.status(400).json({
        message: 'Please provide name, surname, username and password',
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: 'Password must be at least 6 characters',
      });
    }

    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return res.status(400).json({ message: 'Username already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({
      name,
      surname,
      username,
      password: hashedPassword,
      user_type: 'user', // Only 'user' can register (no self-registration as admin)
    });

    const token = jwt.sign(
      { id: user._id, username: user.username, user_type: user.user_type },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: user.id,
        name: user.name,
        surname: user.surname,
        username: user.username,
        user_type: user.user_type,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
};

/**
 * @desc    Login - returns JWT (payload: id, username, user_type)
 * @route   POST /api/auth/login
 */
const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        message: 'Please provide username and password',
      });
    }

    const user = await User.findOne({ username });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: user._id, username: user.username, user_type: user.user_type },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    // Always return { token, user: { id, username, user_type } }
    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        user_type: user.user_type,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
};

/**
 * @desc    Create user - admin only, can create 'admin' or 'user'. Passwords hashed with bcrypt.
 * @route   POST /api/auth/users
 */
const createUser = async (req, res) => {
  try {
    const { name, surname, username, password, user_type } = req.body;

    if (!name || !surname || !username || !password) {
      return res.status(400).json({
        message: 'Please provide name, surname, username and password',
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: 'Password must be at least 6 characters',
      });
    }

    const type = user_type === 'admin' ? 'admin' : 'user';

    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return res.status(400).json({ message: 'Username already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({
      name,
      surname,
      username,
      password: hashedPassword,
      user_type: type,
    });

    res.status(201).json({
      message: 'User created successfully',
      user: {
        id: user.id,
        name: user.name,
        surname: user.surname,
        username: user.username,
        user_type: user.user_type,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
};

module.exports = { register, login, createUser };
