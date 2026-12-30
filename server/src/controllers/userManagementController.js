const User = require('../models/User');
const PageView = require('../models/PageView');
const {
  normalizeEmail,
  normalizeMobile,
  normalizeEnrollment,
} = require('../utils/identifierUtils');

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function formatDuplicateError(err) {
  if (err && err.code === 11000 && err.keyPattern) {
    const field = Object.keys(err.keyPattern)[0];
    const labels = {
      email: 'Email address',
      mobile: 'Mobile number',
      enrollmentNumber: 'Enrollment number',
    };
    return `${labels[field] || field} is already assigned to another user`;
  }
  return null;
}

// @desc    List & search normal users
// @route   GET /api/admin/users
// @access  Admin Only
const listUsers = async (req, res, next) => {
  try {
    const { search = '', status = 'all', page = 1, limit = 25 } = req.query;
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 25));

    const filter = {};
    if (status === 'active') filter.isActive = true;
    if (status === 'inactive') filter.isActive = false;

    const trimmedSearch = search.trim();
    if (trimmedSearch) {
      const rx = new RegExp(escapeRegex(trimmedSearch), 'i');
      filter.$or = [
        { fullName: rx },
        { email: rx },
        { mobile: rx },
        { enrollmentNumber: rx },
      ];
    }

    const [users, total, totalAll, activeCount] = await Promise.all([
      User.find(filter)
        .select('-password')
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .lean(),
      User.countDocuments(filter),
      User.countDocuments(),
      User.countDocuments({ isActive: true }),
    ]);

    res.json({
      success: true,
      data: {
        users,
        pagination: {
          total,
          page: pageNum,
          limit: limitNum,
          pages: Math.max(1, Math.ceil(total / limitNum)),
        },
        summary: {
          total: totalAll,
          active: activeCount,
          inactive: totalAll - activeCount,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a normal user account (Admin only)
// @route   POST /api/admin/users
// @access  Admin Only
const createUser = async (req, res, next) => {
  try {
    const {
      fullName,
      email,
      mobile,
      enrollmentNumber,
      password,
      mustChangePassword = true,
    } = req.body;

    if (!fullName || !fullName.trim()) {
      return res.status(400).json({ success: false, message: 'Full name is required' });
    }

    const normEmail = normalizeEmail(email);
    const normMobile = normalizeMobile(mobile);
    const normEnrollment = normalizeEnrollment(enrollmentNumber);

    if (mobile && mobile.trim() && !normMobile) {
      return res.status(400).json({
        success: false,
        message: 'Mobile number must contain valid digits',
      });
    }

    if (!normEmail && !normMobile && !normEnrollment) {
      return res.status(400).json({
        success: false,
        message: 'At least one login identifier (email, mobile number, or enrollment number) is required',
      });
    }

    if (!password || password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long',
      });
    }

    // Force role to 'user' regardless of any client payload
    const user = await User.create({
      fullName: fullName.trim(),
      email: normEmail,
      mobile: normMobile,
      enrollmentNumber: normEnrollment,
      password,
      role: 'user',
      isActive: true,
      mustChangePassword: Boolean(mustChangePassword),
      createdBy: req.admin._id,
    });

    const safeUser = user.toObject();
    delete safeUser.password;

    res.status(201).json({
      success: true,
      data: safeUser,
      message: `User '${safeUser.fullName}' created successfully`,
    });
  } catch (error) {
    const dupMsg = formatDuplicateError(error);
    if (dupMsg) {
      return res.status(400).json({ success: false, message: dupMsg });
    }
    if (error.name === 'ValidationError') {
      const msg = Object.values(error.errors)[0]?.message || 'Validation failed';
      return res.status(400).json({ success: false, message: msg });
    }
    next(error);
  }
};

// @desc    Update normal user details
// @route   PUT /api/admin/users/:id
// @access  Admin Only
const updateUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const { fullName, email, mobile, enrollmentNumber, isActive } = req.body;

    if (fullName !== undefined) {
      if (!fullName.trim()) {
        return res.status(400).json({ success: false, message: 'Full name cannot be empty' });
      }
      user.fullName = fullName.trim();
    }

    if (email !== undefined) {
      user.email = normalizeEmail(email);
    }
    if (mobile !== undefined) {
      if (mobile && mobile.trim() && !normalizeMobile(mobile)) {
        return res.status(400).json({
          success: false,
          message: 'Mobile number must contain valid digits',
        });
      }
      user.mobile = normalizeMobile(mobile);
    }
    if (enrollmentNumber !== undefined) {
      user.enrollmentNumber = normalizeEnrollment(enrollmentNumber);
    }
    if (typeof isActive === 'boolean') {
      user.isActive = isActive;
    }

    await user.save();

    const safeUser = user.toObject();
    delete safeUser.password;

    res.json({
      success: true,
      data: safeUser,
      message: `User '${safeUser.fullName}' updated successfully`,
    });
  } catch (error) {
    const dupMsg = formatDuplicateError(error);
    if (dupMsg) {
      return res.status(400).json({ success: false, message: dupMsg });
    }
    if (error.name === 'ValidationError') {
      const msg = Object.values(error.errors)[0]?.message || 'Validation failed';
      return res.status(400).json({ success: false, message: msg });
    }
    next(error);
  }
};

// @desc    Activate or deactivate user account
// @route   PATCH /api/admin/users/:id/status
// @access  Admin Only
const toggleUserStatus = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const nextStatus = typeof req.body.isActive === 'boolean' ? req.body.isActive : !user.isActive;
    user.isActive = nextStatus;
    await user.save();

    res.json({
      success: true,
      data: user,
      message: `User '${user.fullName}' ${nextStatus ? 'activated' : 'deactivated'}`,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Reset a user's password (Admin only, forces change on next login)
// @route   POST /api/admin/users/:id/reset-password
// @access  Admin Only
const resetUserPassword = async (req, res, next) => {
  try {
    const { newPassword, mustChangePassword = true } = req.body;
    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters long',
      });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    user.password = newPassword;
    user.mustChangePassword = Boolean(mustChangePassword);
    await user.save();

    res.json({
      success: true,
      message: `Password reset for '${user.fullName}'. User will be prompted to change it on next login.`,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get individual user activity (last login, last active, recent page visits)
// @route   GET /api/admin/users/:id/activity
// @access  Admin Only
const getUserActivity = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password').lean();
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const [recentPages, totalPageViews] = await Promise.all([
      PageView.find({ userId: user._id })
        .select('pageUrl pageTitle enteredAt timeSpent')
        .sort({ enteredAt: -1 })
        .limit(30)
        .lean(),
      PageView.countDocuments({ userId: user._id }),
    ]);

    res.json({
      success: true,
      data: {
        user,
        totalPageViews,
        recentPages,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  listUsers,
  createUser,
  updateUser,
  toggleUserStatus,
  resetUserPassword,
  getUserActivity,
};

