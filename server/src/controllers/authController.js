import User from '../models/User.js';
import argon2 from 'argon2';

export const register = async (req, res, next) => {
  try {
    const { username, email, password } = req.body;

    // Basic check for existing user
    const existingUser = await User.findOne({ $or: [{ email }, { username }] });
    if (existingUser) {
      const error = new Error('User with this email or username already exists');
      error.status = 400;
      error.code = 'USER_EXISTS';
      throw error;
    }

    // Hash password
    const hashedPassword = await argon2.hash(password);

    const user = await User.create({
      username,
      email,
      password: hashedPassword
    });

    // Remove password from response
    const userResponse = user.toObject();
    delete userResponse.password;

    res.status(201).json({
      data: { user: userResponse },
      meta: { message: 'User registered successfully' }
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      const error = new Error('Invalid email or password');
      error.status = 401;
      error.code = 'INVALID_CREDENTIALS';
      throw error;
    }

    const isMatch = await argon2.verify(user.password, password);
    if (!isMatch) {
      const error = new Error('Invalid email or password');
      error.status = 401;
      error.code = 'INVALID_CREDENTIALS';
      throw error;
    }

    // Create session
    req.session.userId = user._id;

    const userResponse = user.toObject();
    delete userResponse.password;

    res.status(200).json({
      data: { user: userResponse },
      meta: { message: 'Login successful' }
    });
  } catch (error) {
    next(error);
  }
};

export const logout = (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ error: { message: 'Could not log out' } });
    }
    res.clearCookie('trip_session');
    res.status(200).json({ data: null, meta: { message: 'Logout successful' } });
  });
};

export const getMe = async (req, res, next) => {
  try {
    if (!req.session.userId) {
      return res.status(200).json({ data: { user: null } });
    }

    const user = await User.findById(req.session.userId);
    res.status(200).json({ data: { user } });
  } catch (error) {
    next(error);
  }
};
