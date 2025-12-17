import mongoose, { Connection } from 'mongoose';

let cachedConnection: Connection | null = null;

export async function connectDB(): Promise<Connection> {
  if (cachedConnection) {
    console.log('Using cached MongoDB connection');
    return cachedConnection;
  }

  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    throw new Error('MONGODB_URI environment variable is not defined');
  }

  try {
    console.log('🔗 Connecting to MongoDB...');
    console.log('📍 URI (masked):', mongoUri.replace(/:[^:]*@/, ':****@'));
    
    const connection = await mongoose.connect(mongoUri, {
      maxPoolSize: 10,
      minPoolSize: 5,
      maxIdleTimeMS: 60000,
      socketTimeoutMS: 45000,
      serverSelectionTimeoutMS: 5000,
      retryWrites: true,
      w: 'majority',
    });

    cachedConnection = connection.connection;
    console.log('✅ MongoDB connected successfully!');
    console.log('📊 Database:', cachedConnection.name);
    console.log('🖥️  Host:', cachedConnection.host);
    console.log('🔌 Ready State:', cachedConnection.readyState, '(1 = connected)');
    return cachedConnection;
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    if (error instanceof Error) {
      console.error('Error message:', error.message);
      console.error('Stack:', error.stack);
    }
    throw new Error(`Failed to connect to MongoDB: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export async function disconnectDB(): Promise<void> {
  if (!cachedConnection) {
    return;
  }

  try {
    await mongoose.disconnect();
    cachedConnection = null;
    console.log('✓ MongoDB disconnected');
  } catch (error) {
    console.error('Error disconnecting from MongoDB:', error);
  }
}

export default connectDB;
