const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
  // Header mathi token read karvo
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Access Denied! Token missing or invalid format.',
    });
  }

  const token = authHeader.split(' ')[1];

  try {
    // Token Verify karvo
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // Decoded payload (userId) req.user ma store thase
    next();
  } catch (error) {
    return res.status(403).json({
      success: false,
      message: 'Invalid or Expired Token',
    });
  }
};

module.exports = { verifyToken };