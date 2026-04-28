import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

const connectDB = async () => {
  const uri = process.env.MONGO_URI;
  let connectionUri = uri;
  let memoryServer;

  if (!connectionUri) {
    memoryServer = await MongoMemoryServer.create();
    connectionUri = memoryServer.getUri();
    console.log(`No MONGO_URI configured. Using in-memory MongoDB at ${connectionUri}`);
  }

  try {
    const conn = await mongoose.connect(connectionUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    const shouldFallback = !uri || error.message.includes('ECONNREFUSED') || error.message.includes('failed to connect');
    if (shouldFallback) {
      memoryServer = memoryServer || await MongoMemoryServer.create();
      connectionUri = memoryServer.getUri();
      console.log(`Falling back to in-memory MongoDB at ${connectionUri}`);
      const conn = await mongoose.connect(connectionUri, {
        useNewUrlParser: true,
        useUnifiedTopology: true
      });
      console.log(`MongoDB connected: ${conn.connection.host}`);
      return;
    }

    console.error('MongoDB connection error:', error.message);
    process.exit(1);
  }
};

export default connectDB;
