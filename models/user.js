const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      required: true,
      unique: true,
    },
     userName: {
      type: String,
   
    },
    coins: {
      type: Number,
      default: 0,
    },
    levels: {
      type: Number,
      default: 1,
    },
    removeAdsLifetime: {
      type: Boolean,
      default: false,
    },
    removeAdsOneMonth: {
      type: Boolean,
      default: false,
    },

    equippedFrameId: { type: Number, default: 0 },
    equippedAvatarId: { type: Number, default: 1 },

    // Unlocked Frames and Avatars Array
    unlockedFrames: [{ type: Number }],  // e.g., [0, 1]
    unlockedAvatars: [{ type: Number }],


    FirstTryWins: { type: Number, default: 0 },
    HighestWinStreak: { type: Number, default: 0 },
    WinStreakCount: { type: Number, default: 0 },
    BoatVIPPass: {
      type: Boolean,
      default: false, // Default value false rahegi
    },
    // rewardAdsEnabled: {
    //   type: Boolean,
    //   default: true,
    // },
    // rewardInterstitialAdsEnabled: {
    //   type: Boolean,
    //   default: true,
    // },
    // JWT Token store karne ke liye field
    token: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('User', userSchema);