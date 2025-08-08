import { NextRequest, NextResponse } from 'next/server';
import Redis from 'ioredis';

// Gunakan variabel lingkungan untuk konfigurasi yang lebih fleksibel
const redisHost = process.env.REDIS_HOST || 'localhost';
const redisPassword = process.env.REDIS_PASSWORD;

let redis: Redis;

try {
  const redisOptions: { host: string; port: number; password?: string } = {
    host: redisHost,
    port: 6379,
  };

  if (redisPassword) {
    redisOptions.password = redisPassword;
  }

  redis = new Redis(redisOptions);
  console.log('Redis client initialized.');

} catch (error) {
  console.error('Failed to initialize Redis client:', error);
  // Tangani kesalahan inisialisasi jika diperlukan
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { message } = body;

    if (!message) {
      return NextResponse.json(
        { error: 'Message cannot be empty' },
        { status: 400 }
      );
    }
    
    // Periksa koneksi Redis sebelum mencoba menyimpannya
    if (!redis) {
      console.error('Redis client not available.');
      return NextResponse.json(
        { error: 'Server is not configured to save messages.' },
        { status: 500 }
      );
    }

    console.log('Attempting to save message to Redis:', message);
    const key = `user_input:${Date.now()}`;
    await redis.set(key, message);
    console.log('Message saved successfully with key:', key);
    
    return NextResponse.json(
      { message: 'Message successfully saved to Redis!' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error processing request:', error);
    return NextResponse.json(
      { error: 'Failed to save message to Redis' },
      { status: 500 }
    );
  }
}