
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please add a name'],
      trim: true,
      maxlength: [50, 'Name cannot exceed 50 characters']
    },

    email: {
      type: String,
      required: [true, 'Please add an email'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,})+$/,
        'Please enter a valid email'
      ]
    },

    password: {
      type: String,
      required: [true, 'Please add a password'],
      minlength: [10, 'Password must be at least 10 characters'],
      select: false
    },

    role: {
      type: String,
      enum: ['Student', 'Mentor', 'Administrator'],
      default: 'Student'
    },

    permissions: {
      type: [String],
      default: []
    },

    isEmailVerified: {
      type: Boolean,
      default: true
    },

    emailVerificationTokenHash: String,
    emailVerificationExpires: Date,
    passwordResetTokenHash: String,
    passwordResetExpires: Date,
    passwordChangedAt: Date,

    failedLoginAttempts: {
      type: Number,
      default: 0
    },

    lockUntil: Date,
    activeSessionId: String,

    loginHistory: [
      {
        at: {
          type: Date,
          default: Date.now
        },
        ip: String,
        userAgent: String,
        success: Boolean,
        detail: String
      }
    ],

    createdAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

// Password hashing middleware - Mongoose 9 compatible
UserSchema.pre('save', async function () {
  if (!this.isModified('password')) {
    return;
  }

  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
});

// Compare entered password with hashed password
UserSchema.methods.matchPassword = function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', UserSchema);
