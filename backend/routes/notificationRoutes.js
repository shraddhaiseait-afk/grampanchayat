const express = require('express');
const { dataService } = require('../utils/dataService');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

// @route   GET /api/notifications
// @desc    Get logged-in user's notifications
router.get('/', async (req, res, next) => {
  try {
    const notifications = await dataService.getNotificationsByUser(req.user._id);
    const unreadCount = notifications.filter((n) => !n.isRead).length;
    res.json({ success: true, unreadCount, notifications });
  } catch (error) {
    next(error);
  }
});

// @route   PATCH /api/notifications/read-all
router.patch('/read-all', async (req, res, next) => {
  try {
    await dataService.markAllNotificationsRead(req.user._id);
    res.json({ success: true, message: 'All notifications marked as read.' });
  } catch (error) {
    next(error);
  }
});

// @route   PATCH /api/notifications/:id/read
router.patch('/:id/read', async (req, res, next) => {
  try {
    const notification = await dataService.markNotificationRead(req.params.id, req.user._id);
    if (!notification) {
      return res.status(404).json({ success: false, message: 'Notification not found.' });
    }
    res.json({ success: true, notification });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
