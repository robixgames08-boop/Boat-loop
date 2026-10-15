const mongoose = require('mongoose');

const avatarSchema = new mongoose.Schema(
  {
    avatarId: {
      type: Number,
      required: true,
      unique: true,
    },
    itemName: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      default: '',
    },
    unlockPrice: {
      type: Number,
      default: 0,
    },

    isUnlockedByDefault: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Avatar', avatarSchema);