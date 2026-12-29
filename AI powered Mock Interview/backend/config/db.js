
const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const mongoURI =
      process.env.MONGODB_URI || process.env.MONGO_URI;

    if (!mongoURI) {
      throw new Error(
        'MongoDB URI is missing. Please check your backend .env file.'
      );
    }

    const conn = await mongoose.connect(mongoURI);

    console.log(
      `✅ MongoDB Connected: ${conn.connection.host}`
    );

  } catch (error) {
    console.error(
      `❌ MongoDB connection error: ${error.message}`
    );

    process.exit(1);
  }
};

module.exports = connectDB;
