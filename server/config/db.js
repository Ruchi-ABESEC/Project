const mongoose = require('mongoose');

/**
 * Connects the Node.js server to MongoDB using the MONGO_URI environment variable.
 * Fails fast on missing URI or initial connection error so deployments surface misconfiguration immediately.
 */
const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI;

  // Validate required environment variable before attempting to open a socket.
  if (!mongoUri) {
    throw new Error('MONGO_URI is not defined in environment variables.');
  }

  // Establish connection using Mongoose default pooling and strict query behavior.
  const conn = await mongoose.connect(mongoUri);
  console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);

  // Log runtime disconnects so operations can diagnose transient network issues.
  mongoose.connection.on('disconnected', () => {
    console.warn('MongoDB connection lost. Waiting for driver reconnect...');
  });

  return conn;
};

module.exports = connectDB;
