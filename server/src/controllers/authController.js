const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const User = require('../models/User');
const { buildLoginLookup } = require('../utils/identifierUtils');

const generateToken = (id, role) => {
  return jwt.sign(
    { id, role },
    process.env.JWT_SECRET || 'placement_portal_jwt_secret_secure_key_2026',
    { expiresIn: '7d' }
  );
};

// @desc    Flexible login for Admin and Normal Users (Email, Mobile, or Enrollment Number)
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res, next) => {
  try {
    const { loginId, email, username, userId, password } = req.body;
    const rawIdentifier = (loginId || email || username || userId || '').trim();

    if (!rawIdentifier || !password) {
      return res.status(400).json({
        success: false,
        message: 'Login ID and password are required',
      });
    }

    const { userOr, adminOr } = buildLoginLookup(rawIdentifier);

    const [matchedAdmins, matchedUsers] = await Promise.all([
      adminOr.length > 0 ? Admin.find({ $or: adminOr }).limit(2) : Promise.resolve([]),
      userOr.length > 0 ? User.find({ $or: userOr }).limit(2) : Promise.resolve([]),
    ]);

    const totalMatches = matchedAdmins.length + matchedUsers.length;

    if (totalMatches === 0) {
      return res.status(401).json({
        success: false,
        message: 'Invalid login credentials. Please check your Login ID and password.',
      });
    }

    // Reject ambiguous identifiers safely
    if (totalMatches > 1) {
      return res.status(401).json({
        success: false,
        message: 'Multiple accounts matched this identifier. Please contact Admin for assistance.',
      });
    }

    // Admin account login
    if (matchedAdmins.length === 1) {
      const admin = matchedAdmins[0];
      const isMatch = await admin.comparePassword(password);
      if (!isMatch) {
        return res.status(401).json({
          success: false,
          message: 'Invalid login credentials. Please check your Login ID and password.',
        });
      }

      const token = generateToken(admin._id, 'admin');
      return res.json({
        success: true,
        data: {
          _id: admin._id,
          username: admin.username,
          fullName: admin.username,
          email: admin.email,
          role: 'admin',
          mustChangePassword: false,
          token,
        },
        message: 'Login successful',
      });
    }

    // Normal User account login
    const user = matchedUsers[0];
    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Your account has been deactivated. Please contact Admin.',
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid login credentials. Please check your Login ID and password.',
      });
    }

    const now = new Date();
    user.lastLogin = now;
    user.lastActiveAt = now;
    await user.save();

    const token = generateToken(user._id, 'user');

    return res.json({
      success: true,
      data: {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        mobile: user.mobile,
        enrollmentNumber: user.enrollmentNumber,
        role: 'user',
        isActive: user.isActive,
        mustChangePassword: user.mustChangePassword,
        lastLogin: user.lastLogin,
        token,
      },
      message: 'Login successful',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current authenticated user or admin profile
// @route   GET /api/auth/me
// @access  Protected (Admin or Active User)
const getMe = async (req, res) => {
  res.json({
    success: true,
    data: req.user,
  });
};

// @desc    Change password for currently authenticated user or admin
// @route   POST /api/auth/change-password
// @access  Protected (Admin or Active User)
const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Current password and new password are required',
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters long',
      });
    }

    if (confirmPassword !== undefined && newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'New password and confirm password do not match',
      });
    }

    const Model = req.role === 'admin' ? Admin : User;
    const account = await Model.findById(req.user._id);
    if (!account) {
      return res.status(404).json({ success: false, message: 'Account not found' });
    }

    const isMatch = await account.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect',
      });
    }

    const isSame = await account.comparePassword(newPassword);
    if (isSame) {
      return res.status(400).json({
        success: false,
        message: 'New password must be different from your current password',
      });
    }

    account.password = newPassword;
    if (req.role === 'user') {
      account.mustChangePassword = false;
    }
    await account.save();

    res.json({
      success: true,
      data: {
        mustChangePassword: false,
      },
      message: 'Password updated successfully',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Logout acknowledgement
// @route   POST /api/auth/logout
// @access  Protected
const logout = async (req, res) => {
  res.json({
    success: true,
    message: 'Logged out successfully',
  });
};

// @desc    Explicitly block public registration
// @route   POST /api/auth/register | /api/auth/signup
// @access  Disabled
const registerDisabled = (req, res) => {
  return res.status(403).json({
    success: false,
    message: 'Public registration is disabled. Please contact Admin for your login credentials.',
  });
};

module.exports = {
  login,
  getMe,
  changePassword,
  logout,
  registerDisabled,
};

