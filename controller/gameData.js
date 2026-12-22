// const RemoteConfig = require('../Models/RemoteConfig');
const fs = require("fs");
const path = require("path"); // 1. Sabse pehle 'path' module ko require karein

// 2. Select - Sabhi ya kisi ek config ko dhundna
exports.getGameData = async (req, res) => {
  try {
    // 2. __dirname ke sath path.join use karein taaki sahi absolute path mile
    const filePath = path.join(__dirname, "../ServerData/Data.json");
    
    const rawData = fs.readFileSync(filePath);
    const games = JSON.parse(rawData);

    const assetBaseUrl = process.env.ASSET_BASE_URL || 'http://192.18.1.45:5000';

    // const finalGames = games.map(game => ({
    //     ...game,
    //     // iconUrl: `${assetBaseUrl}/icons/${game.iconFile}`
    // }));

    res.json({
        success: true,
        data: games
    });

  } catch (err) {
    res.status(500).json({ 
      success: false,
      error: err.message 
    });
  }
};