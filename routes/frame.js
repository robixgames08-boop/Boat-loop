const express = require('express');
const router = express.Router();
const {
  createFrame,
  getAllFrames,
  getFrameById,
  updateFrame,
  deleteFrame,
  purchaseFrame,
} = require('../controller/frame');
const { verifyToken } = require('../middleware/auth');

// Public / Fetch Routes
router.post('/all', getAllFrames);                   // SELECT ALL
router.get('/:frameId', getFrameById);              // SELECT BY ID

// Admin Routes (Frame Management)
router.post('/create', createFrame);                // INSERT
router.post('/update/:frameId', updateFrame);        // UPDATE
router.post('/delete/:frameId', deleteFrame);     // DELETE

// User Protected Purchase Route
router.post('/purchase', verifyToken, purchaseFrame); // PURCHASE

module.exports = router;