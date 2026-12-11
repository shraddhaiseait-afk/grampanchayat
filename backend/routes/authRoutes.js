const express = require('express');
const bcrypt = require('bcryptjs');
const { body, validationResult } = require('express-validator');
const { dataService } = require('../utils/dataService');
const { generateToken, protect } = require('../middleware/auth');
const { generateOtp, verifyOtp, dispatchSmsOtp } = require('../utils/otpService');
const { sendCitizenAlert } = require('../utils/alertService');

const router = express.Router();

// @route   POST /api/auth/register
// @desc    Register a new citizen
router.post(
  '/register',
  [
    body('name').trim().notEmpty().withMessage('Full name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('mobile').matches(/^[6-9]\d{9}$/).withMessage('Valid 10-digit Indian mobile number is required'),
    body('village').trim().notEmpty().withMessage('Village / Gram Panchayat is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, message: errors.array()[0].msg, errors: errors.array() });
      }

      const { name, email, mobile, village, ward, password, preferredLanguage, otp } = req.body;

      const existing = await dataService.findUserByEmail(email);
      if (existing) {
        return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
      }
      const existingMobile = await dataService.findUserByMobile(mobile);
      if (existingMobile) {
        return res.status(409).json({ success: false, message: 'An account with this mobile number already exists.' });
      }

      let isMobileVerified = false;
      if (otp) {
        const otpCheck = verifyOtp(mobile, otp, 'register');
        if (!otpCheck.valid) {
          return res.status(400).json({ success: false, message: otpCheck.message });
        }
        isMobileVerified = true;
      }

      const user = await dataService.createUser({
        name,
        email,
        mobile,
        village,
        ward: ward || 'Ward 1',
        password,
        role: 'citizen',
        isMobileVerified,
        preferredLanguage: preferredLanguage || 'en'
      });

      await sendCitizenAlert({
        userId: user._id,
        title: 'Welcome to GramConnect',
        message: `Namaste ${user.name}! Your citizen account is active. You can now submit and track Gram Panchayat complaints online.`,
        type: 'system',
        mobile: user.mobile,
        email: user.email
      });

      const token = generateToken(user);
      res.status(201).json({
        success: true,
        message: 'Registration successful',
        token,
        user
      });
    } catch (error) {
      next(error);
    }
  }
);

// @route   POST /api/auth/login
// @desc    Authenticate user (citizen or admin)
router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').notEmpty().withMessage('Password is required')
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, message: errors.array()[0].msg });
      }

      const { email, password } = req.body;
      const user = await dataService.findUserByEmail(email, true);
      if (!user) {
        return res.status(401).json({ success: false, message: 'Invalid email or password.' });
      }
      if (user.isActive === false) {
        return res.status(403).json({ success: false, message: 'Account is deactivated. Please contact the Panchayat office.' });
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(401).json({ success: false, message: 'Invalid email or password.' });
      }

      const safeUser = { ...user };
      delete safeUser.password;

      const token = generateToken(safeUser);
      res.json({
        success: true,
        token,
        user: safeUser
      });
    } catch (error) {
      next(error);
    }
  }
);

// @route   POST /api/auth/demo-login
// @desc    One-click demo login for college presentation
router.post('/demo-login', async (req, res, next) => {
  try {
    if (process.env.DEMO_MODE === 'false') {
      return res.status(403).json({ success: false, message: 'Demo login is disabled.' });
    }
    const { role } = req.body;
    const email =
      role === 'admin'
        ? 'admin@gramconnect.in'
        : role === 'staff'
        ? 'staff@gramconnect.in'
        : 'ramesh.patil@gramconnect.in';
    const user = await dataService.findUserByEmail(email, false);
    if (!user) {
      return res.status(404).json({ success: false, message: 'Demo account not found.' });
    }
    const token = generateToken(user);
    res.json({ success: true, token, user });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/auth/send-otp
// @desc    Send 6-digit SMS OTP for mobile login or registration verification
router.post(
  '/send-otp',
  [body('mobile').matches(/^[6-9]\d{9}$/).withMessage('Valid 10-digit Indian mobile number is required')],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, message: errors.array()[0].msg });
      }
      const { mobile, purpose = 'login' } = req.body;
      const existing = await dataService.findUserByMobile(mobile);

      if (purpose === 'login' && !existing) {
        return res.status(404).json({
          success: false,
          message: 'No account found with this mobile number. Please register first.'
        });
      }
      if (purpose === 'register' && existing) {
        return res.status(409).json({
          success: false,
          message: 'This mobile number is already registered. Please log in instead.'
        });
      }

      const code = generateOtp(mobile, purpose);
      const delivery = await dispatchSmsOtp(mobile, code);
      res.json({
        success: true,
        message: `OTP sent to +91 ${mobile}. Valid for 5 minutes.`,
        provider: delivery.provider,
        demoOtp: process.env.DEMO_MODE !== 'false' ? delivery.demoOtp : undefined
      });
    } catch (error) {
      next(error);
    }
  }
);

// @route   POST /api/auth/verify-otp-login
// @desc    Verify mobile OTP and sign in user
router.post(
  '/verify-otp-login',
  [
    body('mobile').matches(/^[6-9]\d{9}$/).withMessage('Valid 10-digit mobile number is required'),
    body('otp').isLength({ min: 6, max: 6 }).withMessage('6-digit OTP is required')
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, message: errors.array()[0].msg });
      }
      const { mobile, otp } = req.body;
      const check = verifyOtp(mobile, otp, 'login');
      if (!check.valid) {
        return res.status(400).json({ success: false, message: check.message });
      }

      const user = await dataService.findUserByMobile(mobile, false);
      if (!user) {
        return res.status(404).json({ success: false, message: 'Account not found.' });
      }
      if (user.isActive === false) {
        return res.status(403).json({ success: false, message: 'Account is deactivated.' });
      }
      if (!user.isMobileVerified) {
        await dataService.updateUser(user._id, { isMobileVerified: true });
        user.isMobileVerified = true;
      }

      const token = generateToken(user);
      res.json({ success: true, token, user });
    } catch (error) {
      next(error);
    }
  }
);

// @route   POST /api/auth/forgot-password
// @desc    Verify citizen email & mobile and reset password (offline-friendly civic verification)
router.post(
  '/forgot-password',
  [
    body('email').isEmail().withMessage('Valid email is required'),
    body('mobile').matches(/^[6-9]\d{9}$/).withMessage('Registered 10-digit mobile number is required'),
    body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters')
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, message: errors.array()[0].msg });
      }

      const { email, mobile, newPassword } = req.body;
      const user = await dataService.findUserByEmail(email);
      if (!user || user.mobile !== mobile) {
        return res.status(400).json({
          success: false,
          message: 'Email and registered mobile number do not match our records.'
        });
      }

      await dataService.updateUserPassword(user._id, newPassword);
      res.json({
        success: true,
        message: 'Password reset successfully. You can now sign in with your new password.'
      });
    } catch (error) {
      next(error);
    }
  }
);

// @route   GET /api/auth/me
// @desc    Get current logged-in user
router.get('/me', protect, async (req, res) => {
  res.json({ success: true, user: req.user });
});

// @route   PUT /api/auth/profile
// @desc    Update citizen/admin profile
router.put(
  '/profile',
  protect,
  [
    body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
    body('mobile').optional().matches(/^[6-9]\d{9}$/).withMessage('Invalid 10-digit mobile number')
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, message: errors.array()[0].msg });
      }

      const allowed = {};
      ['name', 'mobile', 'village', 'ward', 'preferredLanguage'].forEach((k) => {
        if (req.body[k] !== undefined) allowed[k] = req.body[k];
      });

      const updated = await dataService.updateUser(req.user._id, allowed);
      res.json({ success: true, message: 'Profile updated successfully', user: updated });
    } catch (error) {
      next(error);
    }
  }
);

module.exports = router;
