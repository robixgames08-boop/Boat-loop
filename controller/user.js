const User = require('../models/user');
const jwt = require('jsonwebtoken');
const { getOrCreateMasterConfig } = require('./appConfig');
const Frame = require('../models/frame');
const Avatar = require('../models/avatar');
const FAKE_USERS = require('../constants/fakeUsers');
// 1. LOGIN / SIGNUP (Generate JWT Token)
// const loginOrGetUser = async (req, res) => {
//   try {
//     const { userId } = req.body;

//     if (!userId) {
//       return res.status(400).json({ success: false, message: 'userId is required' });
//     }

//     let user = await User.findOne({ userId });
//     let isNewUser = false;

//     if (!user) {
//       user = new User({ userId });
//       isNewUser = true; // Novo user create thayo
//     }

//     // JWT Token Generate karo
//     const token = jwt.sign(
//       { id: user._id, userId: user.userId },
//       process.env.JWT_SECRET,
//       { expiresIn: '30d' }
//     );

//     // Token ko User record me Save karo
//     user.token = token;
//     await user.save();

//     // Master configuration fetch karo
//     const masterConfig = await getOrCreateMasterConfig();

//     // Data return format
//     res.status(200).json({
//       success: true,
//       message: 'Login successful',
//       data: {
//         ...user.toObject(),
//         isNew: isNewUser, // New User hoy to true, Existing hoy to false
//         enableBannerAds: masterConfig.enableBannerAds,
//         enableRewardedAds: masterConfig.enableRewardedAds,
//         enableRewardedInterstitialAds: masterConfig.enableRewardedInterstitialAds,
//         enableInterstitialAds: masterConfig.enableInterstitialAds,
//       },
//     });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message });
//   }
// };




const loginOrGetUser = async (req, res) => {
  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({ success: false, message: 'userId is required' });
    }

    let user = await User.findOne({ userId });
    let isNewUser = false;

    if (!user) {
      // Default unlocked items fetch karo
      const defaultFrames = await Frame.find({ isUnlockedByDefault: true }).select('frameId');
      const defaultAvatars = await Avatar.find({ isUnlockedByDefault: true }).select('avatarId');

      user = new User({
        userId,
        unlockedFrames: defaultFrames.map((f) => f.frameId),
        unlockedAvatars: defaultAvatars.map((a) => a.avatarId),
      });
      isNewUser = true;
    }

    const token = jwt.sign(
      { id: user._id, userId: user.userId },
      process.env.JWT_SECRET,
      { expiresIn: '30d' }
    );

    user.token = token;
    await user.save();

    const masterConfig = await getOrCreateMasterConfig();
    const framesList = await Frame.find().sort({ frameId: 1 });
    const avatarsList = await Avatar.find().sort({ avatarId: 1 });

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        ...user.toObject(),
        isNew: isNewUser,
        enableBannerAds: masterConfig.enableBannerAds,
        enableRewardedAds: masterConfig.enableRewardedAds,
        enableRewardedInterstitialAds: masterConfig.enableRewardedInterstitialAds,
        enableInterstitialAds: masterConfig.enableInterstitialAds,
       
          frames: framesList,
          avatars: avatarsList,
   
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 2. SELECT / GET USER DATA (Protected)
const getUserProfile = async (req, res) => {
  try {
    // Middleware thi req.user.userId malse
    const user = await User.findOne({ userId: req.user.userId });

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.status(200).json({  
      success: true,
      data: user,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 3. UPDATE USER DATA (Protected)
const updateUserData = async (req, res) => {
  try {
    const {
      coins,
      levels,
      removeAdsLifetime,
      removeAdsOneMonth,
      // rewardAdsEnabled,
      // rewardInterstitialAdsEnabled,
      userId,
      FirstTryWins,
      HighestWinStreak,
      WinStreakCount,
    } = req.body;

    const updateFields = {};

    // Undefined values ne filter karva mate jethi existing data secure rahe
    if (coins !== undefined) updateFields.coins = coins;
    if (levels !== undefined) updateFields.levels = levels;
    if (removeAdsLifetime !== undefined) updateFields.removeAdsLifetime = removeAdsLifetime;
    if (removeAdsOneMonth !== undefined) updateFields.removeAdsOneMonth = removeAdsOneMonth;
    // if (rewardAdsEnabled !== undefined) updateFields.rewardAdsEnabled = rewardAdsEnabled;
    // if (rewardInterstitialAdsEnabled !== undefined) updateFields.rewardInterstitialAdsEnabled = rewardInterstitialAdsEnabled;
    if (FirstTryWins !== undefined) updateFields.FirstTryWins = FirstTryWins;
    if (HighestWinStreak !== undefined) updateFields.HighestWinStreak = HighestWinStreak;
    if (WinStreakCount !== undefined) updateFields.WinStreakCount = WinStreakCount;

    const user = await User.findOneAndUpdate(
      { userId: userId },
      { $set: updateFields },
      { returnDocument: 'after', runValidators: true } // <-- `{ new: true }` ni jagya e `{ returnDocument: 'after' }` set karyu
    );

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.status(200).json({
      success: true,
      message: 'User data updated successfully',
      data: user,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};


const selectFrame = async (req, res) => {
  try {
    // const userId = req.user.userId;
    const { frameId ,userId} = req.body;

    if (frameId === undefined) {
      return res.status(400).json({ success: false, message: 'frameId is required' });
    }

    const user = await User.findOne({ userId });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Check karo ke frame unlocked che ke nahi
    if (!user.unlockedFrames.includes(frameId)) {
      return res.status(400).json({
        success: false,
        message: 'You have not unlocked this frame yet',
      });
    }

    // Equip Frame
    user.equippedFrameId = frameId;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Frame equipped successfully',
      equippedFrameId: user.equippedFrameId,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 2. Select / Equip Avatar API
const selectAvatar = async (req, res) => {
  try {
    // const userId = req.user.userId;
    const { avatarId,userId } = req.body;

    if (avatarId === undefined) {
      return res.status(400).json({ success: false, message: 'avatarId is required' });
    }

    const user = await User.findOne({ userId });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Check karo ke avatar unlocked che ke nahi
    if (!user.unlockedAvatars.includes(avatarId)) {
      return res.status(400).json({
        success: false,
        message: 'You have not unlocked this avatar yet',
      });
    }

    // Equip Avatar
    user.equippedAvatarId = avatarId;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Avatar equipped successfully',
      equippedAvatarId: user.equippedAvatarId,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
// 4. DELETE USER DATA (Protected)
const deleteUser = async (req, res) => {
  try {
    const user = await User.findOneAndDelete({ userId: req.user.userId });

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.status(200).json({
      success: true,
      message: 'User account deleted successfully',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
const getCoinLeaderboard = async (req, res) => {
  try {
    const leaderboard = await User.find({}, 'userId coins levels')
      .sort({ coins: -1 }) // High to Low sorting
      .limit(100);        // Top 100 users

    res.status(200).json({
      success: true,
      count: leaderboard.length,
      data: leaderboard,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
// const getLeaderboard = async (req, res) => {
//   try {
//     // 1. Master Config fetch karo
//     const masterConfig = await getOrCreateMasterConfig();

//     // 2. String value 'coin' che ke 'level' check karine sort condition decide karo
//     let sortCondition = {};

//     if (masterConfig.leaderBorder === 'coin') {
//       // Coin-wise sorting (tie-breaker mate second level check thase)
//       sortCondition = { coins: -1, levels: -1 };
//     } else {
//       // Level-wise sorting (tie-breaker mate second coin check thase)
//       sortCondition = { levels: -1, coins: -1 };
//     }

//     // 3. Leaderboard list fetch karo
//     const leaderboard = await User.find({}, 'userId levels coins equippedAvatarId equippedFrameId')
//       .sort(sortCondition)
//       .limit(100);

//     res.status(200).json({
//       success: true,
//       currentType: masterConfig.leaderBorder, // 'coin' or 'level'
//       count: leaderboard.length,
//       data: leaderboard,
//     });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message });
//   }
// };


const getLeaderboard = async (req, res) => {
  try {
    // 1. Master Config fetch karo
    const masterConfig = await getOrCreateMasterConfig();
    const isCoinSort = masterConfig.leaderBorder === 'coin';

    // 2. Sort condition set karo
    const sortCondition = isCoinSort
      ? { coins: -1, levels: -1 }
      : { levels: -1, coins: -1 };

    // 3. Database se max 30 real users fetch karo
    const realUsers = await User.find(
      {},
      'userId levels coins equippedAvatarId equippedFrameId userName'
    )
      .sort(sortCondition)
      .limit(30)
      .lean();

    // 4. Kitne fake users chahiye? (30 - Real Users Count)
    const neededFakeUsersCount = 30 - realUsers.length;

    let finalLeaderboard = [...realUsers];

    if (neededFakeUsersCount > 0) {
      // 5. Unused fake users pick karo
      const realUserIds = new Set(realUsers.map((u) => u.userId));
      const availableFakeUsers = FAKE_USERS.filter(
        (fake) => !realUserIds.has(fake.userId)
      );

      // Remaining slots fill karne jitne fake users le lo
      const fakeUsersToAdd = availableFakeUsers.slice(0, neededFakeUsersCount);

      // Real and Fake merge karo
      finalLeaderboard = [...realUsers, ...fakeUsersToAdd];
    }

    // 6. Merge hone ke baad dynamic sorting apply karo
    finalLeaderboard.sort((a, b) => {
      if (isCoinSort) {
        if (b.coins !== a.coins) return b.coins - a.coins;
        return b.levels - a.levels;
      } else {
        if (b.levels !== a.levels) return b.levels - a.levels;
        return b.coins - a.coins;
      }
    });

    // Exactly top 30 items hi send karo
    finalLeaderboard = finalLeaderboard.slice(0, 30);

    res.status(200).json({
      success: true,
      currentType: masterConfig.leaderBorder, // 'coin' or 'level'
      count: finalLeaderboard.length,
      data: finalLeaderboard,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
const updateUsername = async (req, res) => {
  try {
    const userId = req.user.userId; // JWT Middleware thi malse
    const { username } = req.body;

    // Check 1: Validation
    if (!username || username.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Username is required',
      });
    }

    const trimmedUsername = username.trim();

    // Check 2: Uniqueness check (Bija koi user ae aa username lidhu che ke nahi)
    const existingUser = await User.findOne({
      username: trimmedUsername,
      userId: { $ne: userId }, // Potana sivay bija users ma search karse
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'Username is already taken. Please choose another one.',
      });
    }

    // Check 3: Update Username
    const updatedUser = await User.findOneAndUpdate(
      { userId: userId },
      { $set: { userName: trimmedUsername } },
      { returnDocument: 'after', runValidators: true }
    );

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Username updated successfully',
      data: {
        userId: updatedUser.userId,
        userName: updatedUser.userName,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
const updateBoatVIPPass = async (req, res) => {
  try {
    const userId = req.user.userId; // JWT middleware se milega
    const { BoatVIPPass } = req.body;

    if (BoatVIPPass === undefined || typeof BoatVIPPass !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'BoatVIPPass boolean value (true/false) is required',
      });
    }

    const updatedUser = await User.findOneAndUpdate(
      { userId: userId },
      { $set: { BoatVIPPass: BoatVIPPass } },
      { returnDocument: 'after', runValidators: true }
    );

    if (!updatedUser) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.status(200).json({
      success: true,
      message: 'BoatVIPPass updated successfully',
      data: {
        userId: updatedUser.userId,
        username: updatedUser.username,
        BoatVIPPass: updatedUser.BoatVIPPass,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};


module.exports = {
  loginOrGetUser,
  getUserProfile,
  updateUserData,
  deleteUser,
  getCoinLeaderboard,
  getLeaderboard,
  selectFrame,
  selectAvatar,
  updateUsername,
  updateBoatVIPPass
};