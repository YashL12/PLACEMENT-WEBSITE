const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const {
  normalizeEmail,
  normalizeMobile,
  normalizeEnrollment,
} = require('../utils/identifierUtils');

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      maxlength: [120, 'Full name cannot exceed 120 characters'],
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: undefined,
    },
    mobile: {
      type: String,
      trim: true,
      default: undefined,
    },
    enrollmentNumber: {
      type: String,
      trim: true,
      uppercase: true,
      default: undefined,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
    },
    role: {
      type: String,
      enum: ['user'],
      default: 'user',
      immutable: true,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    mustChangePassword: {
      type: Boolean,
      default: true,
    },
    lastLogin: {
      type: Date,
      default: null,
      index: true,
    },
    lastActiveAt: {
      type: Date,
      default: null,
      index: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Sparse unique indexes so optional identifiers remain unique when provided
userSchema.index({ email: 1 }, { unique: true, sparse: true });
userSchema.index({ mobile: 1 }, { unique: true, sparse: true });
userSchema.index({ enrollmentNumber: 1 }, { unique: true, sparse: true });
userSchema.index({ createdAt: -1, isActive: 1 });

userSchema.pre('validate', function (next) {
  this.email = normalizeEmail(this.email);
  this.mobile = normalizeMobile(this.mobile);
  this.enrollmentNumber = normalizeEnrollment(this.enrollmentNumber);

  if (!this.email && !this.mobile && !this.enrollmentNumber) {
    this.invalidate(
      'email',
      'At least one login identifier (email, mobile number, or enrollment number) is required'
    );
  }
  next();
});

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.model('User', userSchema);

module.exports = User;

