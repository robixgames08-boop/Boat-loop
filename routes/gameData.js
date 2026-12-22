const express = require('express');
const router = express.Router();
const GameDataController = require('../controller/gameData');


router.post('/Select', GameDataController.getGameData);


module.exports = router;