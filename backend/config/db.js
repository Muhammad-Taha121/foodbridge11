import mongoose from 'mongoose';

/** Connect to MongoDB Atlas. The URI is read from .env and is never printed. */
export async function connectDB() {
  const uri = process.env.MONGO_URI;
  if (!uri) throw new Error('MONGO_URI is missing. Copy .env.example to .env and paste your Atlas connection string.');
  await mongoose.connect(uri);
  console.log('MongoDB connected.');
}
