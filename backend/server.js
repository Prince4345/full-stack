const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const mongoose = require('mongoose');
const dataStore = require('./utils/dataStore');

// Load env vars
dotenv.config();

const app = express();

// Middleware
app.use(express.json());
app.use(cors());

// Routes
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'blinkwell-api',
    storage: dataStore.isUsingMongo() ? 'mongodb' : 'local-json'
  });
});
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/blogs', require('./routes/blogRoutes'));

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/blinkwell';
  try {
    const conn = await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 2500 });
    dataStore.setUseMongo(true);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    dataStore.setUseMongo(false);
    console.warn(`MongoDB unavailable (${error.message}). Using persistent local store (backend/data/db.json).`);
  }

  app.listen(PORT, () => console.log(`Blinkwell API running on port ${PORT}`));
};

startServer();
