const Avatar = require('../models/avatar');
const User = require('../models/user');

// 1. CREATE / INSERT AVATAR (Admin)
const createAvatar = async (req, res) => {
  try {
    const { avatarId, itemName, description, unlockPrice, avatarSprite, isUnlockedByDefault } = req.body;

    const existingAvatar = await Avatar.findOne({ avatarId });
    if (existingAvatar) {
      return res.status(400).json({ success: false, message: 'Avatar with this avatarId already exists' });
    }

    const avatar = await Avatar.create({
      avatarId,
      itemName,
      description,
      unlockPrice,
      avatarSprite,
      isUnlockedByDefault,
    });

    res.status(201).json({
      success: true,
      message: 'Avatar created successfully',
      data: avatar,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 2. READ / SELECT ALL AVATARS
const getAllAvatars = async (req, res) => {
  try {
    const avatars = await Avatar.find().sort({ avatarId: 1 });
    res.status(200).json({
      success: true,
      count: avatars.length,
      data: avatars,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 3. READ / SELECT SINGLE AVATAR
const getAvatarById = async (req, res) => {
  try {
    const avatar = await Avatar.findOne({ avatarId: req.params.avatarId });
    if (!avatar) {
      return res.status(404).json({ success: false, message: 'Avatar not found' });
    }

    res.status(200).json({
      success: true,
      data: avatar,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 4. UPDATE AVATAR (Admin)
const updateAvatar = async (req, res) => {
  try {
    const { avatarId } = req.params;
    const updateData = req.body;

    const avatar = await Avatar.findOneAndUpdate(
      { avatarId: avatarId },
      { $set: updateData },
      { new: true, runValidators: true }
    );

    if (!avatar) {
      return res.status(404).json({ success: false, message: 'Avatar not found' });
    }

    res.status(200).json({
      success: true,
      message: 'Avatar updated successfully',
      data: avatar,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 5. DELETE AVATAR (Admin)
const deleteAvatar = async (req, res) => {
  try {
    const { avatarId } = req.params;

    const avatar = await Avatar.findOneAndDelete({ avatarId: avatarId });

    if (!avatar) {
      return res.status(404).json({ success: false, message: 'Avatar not found' });
    }

    res.status(200).json({
      success: true,
      message: 'Avatar deleted successfully',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 6. PURCHASE AVATAR (User)
const purchaseAvatar = async (req, res) => {
  try {
    const { avatarId ,userId} = req.body;
    // const userId = req.user.userId; // JWT Middleware thi malse

    if (avatarId === undefined) {
      return res.status(400).json({ success: false, message: 'avatarId is required' });
    }

    // 1. Avatar check karo DB ma che ke nahi
    const avatar = await Avatar.findOne({ avatarId });
    if (!avatar) {
      return res.status(404).json({ success: false, message: 'Avatar not found' });
    }

    // 2. User record check karo
    const user = await User.findOne({ userId });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // 3. Already unlocked che ke nahi check karo
    if (user.unlockedAvatars.includes(avatarId)) {
      return res.status(400).json({ success: false, message: 'Avatar is already unlocked' });
    }

    // 4. Check user has enough coins
    // if (user.coins < avatar.unlockPrice) {
    //   return res.status(400).json({
    //     success: false,
    //     message: 'Insufficient coins to purchase this avatar',
    //   });
    // }

    // 5. Coins deduct karo, unlocked list ma add karo ane Auto-equip (select) karo
    // user.coins -= avatar.unlockPrice;
    user.unlockedAvatars.push(avatarId);
    // user.equippedAvatarId = avatarId;

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Avatar purchased and equipped successfully!',
      data: {
        coins: user.coins,
        equippedAvatarId: user.equippedAvatarId,
        unlockedAvatars: user.unlockedAvatars,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createAvatar,
  getAllAvatars,
  getAvatarById,
  updateAvatar,
  deleteAvatar,
  purchaseAvatar,
};