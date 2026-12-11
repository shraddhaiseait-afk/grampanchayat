const mongoose = require('mongoose');

const statusHistorySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: ['Submitted', 'Verified', 'Assigned', 'In Progress', 'Resolved', 'Rejected', 'Reopened'],
      required: true
    },
    remark: {
      type: String,
      trim: true
    },
    updatedByName: {
      type: String,
      default: 'System'
    },
    updatedByRole: {
      type: String,
      enum: ['citizen', 'staff', 'admin', 'system'],
      default: 'system'
    },
    timestamp: {
      type: Date,
      default: Date.now
    }
  },
  { _id: false }
);

const additionalInfoSchema = new mongoose.Schema(
  {
    note: {
      type: String,
      required: true,
      trim: true
    },
    addedBy: {
      type: String,
      default: 'Citizen'
    },
    timestamp: {
      type: Date,
      default: Date.now
    }
  },
  { _id: false }
);

const complaintSchema = new mongoose.Schema(
  {
    complaintId: {
      type: String,
      required: true,
      unique: true,
      index: true
    },
    citizenId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    title: {
      type: String,
      required: [true, 'Complaint title is required'],
      trim: true,
      maxlength: [160, 'Title cannot exceed 160 characters']
    },
    description: {
      type: String,
      required: [true, 'Detailed description is required'],
      trim: true,
      maxlength: [3000, 'Description cannot exceed 3000 characters']
    },
    category: {
      type: String,
      required: [true, 'Complaint category is required'],
      trim: true
    },
    village: {
      type: String,
      required: [true, 'Village / Gram Panchayat is required'],
      trim: true
    },
    ward: {
      type: String,
      required: [true, 'Ward number is required'],
      trim: true
    },
    locationText: {
      type: String,
      required: [true, 'Location landmark or address is required'],
      trim: true
    },
    coordinates: {
      lat: { type: Number, default: 13.2927 },
      lng: { type: Number, default: 77.5389 }
    },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Emergency'],
      default: 'Medium'
    },
    suggestedPriority: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Emergency']
    },
    status: {
      type: String,
      enum: ['Submitted', 'Verified', 'Assigned', 'In Progress', 'Resolved', 'Rejected', 'Reopened'],
      default: 'Submitted',
      index: true
    },
    assignedDepartment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      default: null
    },
    assignedOfficer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Officer',
      default: null
    },
    evidenceImages: [
      {
        type: String
      }
    ],
    isAnonymous: {
      type: Boolean,
      default: false
    },
    expectedResolutionDate: {
      type: Date,
      default: null
    },
    resolvedAt: {
      type: Date,
      default: null
    },
    resolutionRemarks: {
      type: String,
      trim: true,
      default: ''
    },
    statusHistory: [statusHistorySchema],
    additionalInfo: [additionalInfoSchema],
    citizenFeedback: {
      rating: { type: Number, min: 1, max: 5 },
      comment: { type: String, trim: true },
      submittedAt: { type: Date }
    },
    submittedAt: {
      type: Date,
      default: Date.now
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Complaint', complaintSchema);
