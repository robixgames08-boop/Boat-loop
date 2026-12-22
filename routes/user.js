const express = require('express');
const router = express.Router();
const {
  loginOrGetUser,
  getUserProfile,
  updateUserData,
  deleteUser,
  getCoinLeaderboard,
  getLeaderboard,
  selectFrame,
 selectAvatar ,
 updateBoatVIPPass,
 updateUsername
} = require('../controller/user');
const { verifyToken } = require('../middleware/auth');

// Public Route (No Token Required)
router.post('/login', loginOrGetUser);

// Protected Routes (JWT Token Required)
router.post('/profile', verifyToken, getUserProfile);    // SELECT / READ
router.post('/update', verifyToken, updateUserData);     // UPDATE
router.post('/delete', verifyToken, deleteUser);       // DELETE

// Leaderboard Routes (With JWT Protection)
router.post('/leaderboard/coins', verifyToken, getCoinLeaderboard);
router.post('/leaderboard', verifyToken, getLeaderboard);

router.post('/select-frame', verifyToken, selectFrame);
router.post('/select-avatar', verifyToken, selectAvatar);
router.put('/update-username', verifyToken, updateUsername);
router.put('/update-vip-pass',verifyToken, updateBoatVIPPass)
module.exports = router;