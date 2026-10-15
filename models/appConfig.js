const mongoose = require('mongoose');

const appConfigSchema = new mongoose.Schema(
  {
    enableBannerAds: {
      type: Boolean,
      default: true,
    },
    enableRewardedAds: {
      type: Boolean,
      default: true,
    },
    enableRewardedInterstitialAds: {
      type: Boolean,
      default: true,
    },
    enableInterstitialAds: {
      type: Boolean,
      default: true,
    },
   leaderBorder: {
      type: String,
      default: 'level', // 'coin' ya 'level'
      enum: ['coin', 'level'], // Aa bey siway biji value allow nahi thaye
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('AppConfig', appConfigSchema);