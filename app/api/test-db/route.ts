import dbConnect from '@/config/database';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    console.log('🔍 Testing MongoDB connection...');
    
    const conn = await dbConnect();
    
    console.log('✅ Database connected successfully!');
    console.log('Connection State:', conn.connection.readyState); // 1 = connected
    console.log('Database Name:', conn.connection.name);
    console.log('Host:', conn.connection.host);
    
    return NextResponse.json({
      status: 'success',
      message: 'MongoDB connection is working!',
      connectionState: conn.connection.readyState,
      databaseName: conn.connection.name,
      host: conn.connection.host,
    });
  } catch (error: any) {
    console.error('❌ Database connection failed:', error.message);
    
    return NextResponse.json(
      {
        status: 'error',
        message: 'MongoDB connection failed',
        error: error.message,
      },
      { status: 500 }
    );
  }
}
