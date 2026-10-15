const AppConfig = require('../models/appConfig');

// Master App Config Get karva ya Auto-Create karva mate
const getOrCreateMasterConfig = async () => {
  let config = await AppConfig.findOne();
  if (!config) {
    config = await AppConfig.create({});
  }
  return config;
};

// Admin Master Config Update Controller
const updateAppConfig = async (req, res) => {
  try {
    const {
      enableBannerAds,
      enableRewardedAds,
      enableRewardedInterstitialAds,
      enableInterstitialAds,
    } = req.body;

    let config = await AppConfig.findOne();
    if (!config) {
      config = new AppConfig();
    }

    if (enableBannerAds !== undefined) config.enableBannerAds = enableBannerAds;
    if (enableRewardedAds !== undefined) config.enableRewardedAds = enableRewardedAds;
    if (enableRewardedInterstitialAds !== undefined) config.enableRewardedInterstitialAds = enableRewardedInterstitialAds;
    if (enableInterstitialAds !== undefined) config.enableInterstitialAds = enableInterstitialAds;

    await config.save();

    res.status(200).json({
      success: true,
      message: 'Master Ad Settings updated successfully',
      data: config,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get Master Config Only
const getAppConfig = async (req, res) => {
  try {
    const config = await getOrCreateMasterConfig();
    res.status(200).json({
      success: true,
      data: config,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getOrCreateMasterConfig,
  updateAppConfig,
  getAppConfig,
};