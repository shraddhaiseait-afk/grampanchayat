const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    complaintRef: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Complaint'
    },
    complaintId: {
      type: String,
      trim: true
    },
    title: {
      type: String,
      required: true,
      trim: true
    },
    message: {
      type: String,
      required: true,
      trim: true
    },
    type: {
      type: String,
      enum: ['submitted', 'verified', 'assigned', 'status_change', 'resolved', 'reopened', 'rejected', 'system'],
      default: 'status_change'
    },
    channels: {
      inApp: { type: Boolean, default: true },
      sms: { type: String, default: 'Simulated (Demo)' },
      email: { type: String, default: 'Simulated (Demo)' }
    },
    recipientContact: {
      mobile: { type: String, trim: true },
      email: { type: String, trim: true }
    },
    isRead: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Notification', notificationSchema);
