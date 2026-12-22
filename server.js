require('dotenv').config();
const express = require('express');
const connectDB = require('./config/db');
const userRoutes = require('./routes/user');
const avatarRoutes = require('./routes/avatar');
const frameRoutes = require('./routes/frame');
const path = require("path");
const app = express();

// Connect Database
connectDB();

// Middleware
app.use(express.json());

app.use("/bundles", express.static(path.join(__dirname, "ServerData")));
// Routes
app.use('/api/user', userRoutes);
app.use('/api/avatar', avatarRoutes);
app.use('/api/frame', frameRoutes);
app.use("/api/gameData", require("./routes/gameData"));
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});