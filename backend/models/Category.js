const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    nameKn: {
      type: String,
      trim: true,
      default: ''
    },
    icon: {
      type: String,
      default: 'FileText'
    },
    description: {
      type: String,
      trim: true
    },
    defaultDepartmentCode: {
      type: String,
      trim: true
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Category', categorySchema);
