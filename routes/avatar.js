const express = require('express');
const router = express.Router();
const {
  createAvatar,
  getAllAvatars,
  getAvatarById,
  updateAvatar,
  deleteAvatar,
  purchaseAvatar,
} = require('../controller/avatar');
const { verifyToken } = require('../middleware/auth');

// Public / Fetch Routes
router.post('/all', getAllAvatars);                   // SELECT ALL
router.get('/:avatarId', getAvatarById);              // SELECT BY ID

// Admin Routes (Avatar Management)
router.post('/create', createAvatar);                // INSERT
router.post('/update/:avatarId', updateAvatar);        // UPDATE
router.post('/delete/:avatarId', deleteAvatar);     // DELETE

// User Protected Purchase Route
router.post('/purchase', verifyToken, purchaseAvatar); // PURCHASE

module.exports = router;