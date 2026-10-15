const Frame = require('../models/frame');
const User = require('../models/user');

// 1. CREATE / INSERT FRAME (Admin)
const createFrame = async (req, res) => {
  try {
    const { frameId, itemName, description, unlockPrice, frameSprite, isUnlockedByDefault } = req.body;

    const existingFrame = await Frame.findOne({ frameId });
    if (existingFrame) {
      return res.status(400).json({ success: false, message: 'Frame with this frameId already exists' });
    }

    const frame = await Frame.create({
      frameId,
      itemName,
      description,
      unlockPrice,
      frameSprite,
      isUnlockedByDefault,
    });

    res.status(201).json({
      success: true,
      message: 'Frame created successfully',
      data: frame,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 2. READ / SELECT ALL FRAMES
const getAllFrames = async (req, res) => {
  try {
    const frames = await Frame.find().sort({ frameId: 1 });
    res.status(200).json({
      success: true,
      count: frames.length,
      data: frames,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 3. READ / SELECT SINGLE FRAME
const getFrameById = async (req, res) => {
  try {
    const frame = await Frame.findOne({ frameId: req.params.frameId });
    if (!frame) {
      return res.status(404).json({ success: false, message: 'Frame not found' });
    }

    res.status(200).json({
      success: true,
      data: frame,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 4. UPDATE FRAME (Admin)
const updateFrame = async (req, res) => {
  try {
    const { frameId } = req.params;
    const updateData = req.body;

    const frame = await Frame.findOneAndUpdate(
      { frameId: frameId },
      { $set: updateData },
      { new: true, runValidators: true }
    );

    if (!frame) {
      return res.status(404).json({ success: false, message: 'Frame not found' });
    }

    res.status(200).json({
      success: true,
      message: 'Frame updated successfully',
      data: frame,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 5. DELETE FRAME (Admin)
const deleteFrame = async (req, res) => {
  try {
    const { frameId } = req.params;

    const frame = await Frame.findOneAndDelete({ frameId: frameId });

    if (!frame) {
      return res.status(404).json({ success: false, message: 'Frame not found' });
    }

    res.status(200).json({
      success: true,
      message: 'Frame deleted successfully',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 6. PURCHASE FRAME (User)
const purchaseFrame = async (req, res) => {
  try {
    const { frameId,userId } = req.body;
    // const userId = req.user.userId; // JWT Middleware thi malse

    if (frameId === undefined) {
      return res.status(400).json({ success: false, message: 'frameId is required' });
    }

    // 1. Frame check karo DB ma che ke nahi
    const frame = await Frame.findOne({ frameId });
    if (!frame) {
      return res.status(404).json({ success: false, message: 'Frame not found' });
    }

    // 2. User record check karo
    const user = await User.findOne({ userId });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // 3. Already unlocked che ke nahi check karo
    if (user.unlockedFrames.includes(frameId)) {
      return res.status(400).json({ success: false, message: 'Frame is already unlocked' });
    }

    // 4. Check user has enough coins
    // if (user.coins < frame.unlockPrice) {
    //   return res.status(400).json({
    //     success: false,
    //     message: 'Insufficient coins to purchase this frame',
    //   });
    // }

    // 5. Coins deduct karo, unlocked list ma add karo ane Auto-equip (select) karo
    // user.coins -= frame.unlockPrice;
    user.unlockedFrames.push(frameId);
    // user.equippedFrameId = frameId;

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Frame purchased and equipped successfully!',
      data: {
        // coins: user.coins,
        equippedFrameId: user.equippedFrameId,
        unlockedFrames: user.unlockedFrames,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createFrame,
  getAllFrames,
  getFrameById,
  updateFrame,
  deleteFrame,
  purchaseFrame,
};