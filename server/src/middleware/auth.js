const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const User = require('../models/User');

const getJwtSecret = () =>
  process.env.JWT_SECRET || 'placement_portal_jwt_secret_secure_key_2026';

/**
 * Admin-only protection middleware.
 * Rejects unauthenticated requests (401) and non-admin users (403).
 */
const protect = async (req, res, next) => {
  if (
    !req.headers.authorization ||
    !req.headers.authorization.startsWith('Bearer ')
  ) {
    return res.status(401).json({
      success: false,
      message: 'Unauthorized: No token provided in Authorization header',
    });
  }

  try {
    const token = req.headers.authorization.split(' ')[1];
    const decoded = jwt.verify(token, getJwtSecret());

    if (decoded.role && decoded.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: Administrator access required',
      });
    }

    const admin = await Admin.findById(decoded.id).select('-password');
    if (!admin) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: Admin user not found',
      });
    }

    req.admin = admin;
    req.user = admin;
    req.role = 'admin';
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Unauthorized: Token is invalid or expired',
    });
  }
};

/**
 * Authenticated user (both Admin and active Normal User) protection middleware.
 */
const protectUser = async (req, res, next) => {
  if (
    !req.headers.authorization ||
    !req.headers.authorization.startsWith('Bearer ')
  ) {
    return res.status(401).json({
      success: false,
      message: 'Unauthorized: No token provided in Authorization header',
    });
  }

  try {
    const token = req.headers.authorization.split(' ')[1];
    const decoded = jwt.verify(token, getJwtSecret());

    if (!decoded.role || decoded.role === 'admin') {
      const admin = await Admin.findById(decoded.id).select('-password');
      if (!admin) {
        return res.status(401).json({
          success: false,
          message: 'Unauthorized: Account not found',
        });
      }
      req.admin = admin;
      req.user = admin;
      req.role = 'admin';
      return next();
    }

    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: User account not found',
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Your account has been deactivated. Please contact Admin.',
      });
    }

    req.user = user;
    req.role = 'user';
    req.authUserId = user._id;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Unauthorized: Token is invalid or expired',
    });
  }
};

/**
 * Optional authentication for public analytics tracking.
 * Attaches req.authUserId if a valid active User token is present.
 */
const optionalAuth = async (req, res, next) => {
  try {
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer ')
    ) {
      const token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, getJwtSecret());
      if (decoded.role === 'user' && decoded.id) {
        const user = await User.findById(decoded.id).select('_id isActive').lean();
        if (user && user.isActive) {
          req.authUserId = user._id;
        }
      }
    }
  } catch {
    // Ignore invalid/expired tokens on public tracking endpoints
  }
  next();
};

module.exports = { protect, protectUser, optionalAuth };
