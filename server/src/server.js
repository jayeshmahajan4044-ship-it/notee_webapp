import 'dotenv/config';
import app from './app.js';
import { connectDatabase } from './config/database.js';

const PORT = process.env.PORT || 5000;

async function startServer() {
  if (!process.env.MONGODB_URI && process.env.NODE_ENV === 'production') {
    console.error('MONGODB_URI is required in production.');
    process.exit(1);
  }

  if (process.env.MONGODB_URI) {
    try {
      await connectDatabase(process.env.MONGODB_URI);
      console.log('Connected to MongoDB');
    } catch (error) {
      console.error('Failed to connect to MongoDB:', error.message);
      process.exit(1);
    }
  } else {
    console.warn('MONGODB_URI not set — starting server without database connection.');
  }

  app.listen(PORT, () => {
    console.log(`Notee server running on http://localhost:${PORT}`);
  });
}

startServer();
