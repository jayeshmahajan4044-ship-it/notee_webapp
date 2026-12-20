import mongoose from 'mongoose';

/**
 * Connects to MongoDB using the configured MONGODB_URI.
 * @param {string} uri - MongoDB connection string.
 */
export async function connectDatabase(uri) {
  if (!uri) {
    throw new Error('MONGODB_URI is not defined in environment variables.');
  }

  mongoose.set('strictQuery', true);
  await mongoose.connect(uri);
  return mongoose.connection;
}
