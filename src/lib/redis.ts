import Redis from 'ioredis';
import fs from 'fs';

let redisPassword: string | null = null;

if (process.env.REDIS_PASSWORD_FILE) {
  try {
    redisPassword = fs.readFileSync(process.env.REDIS_PASSWORD_FILE, 'utf8').trim();
    console.log("Konfigurasi: Menggunakan password dari Docker Secret.");
  } catch (err) {
    console.error("ERROR: Gagal membaca file password dari secret:", err);
  }
} else {
  console.log("Konfigurasi: Menjalankan tanpa password (mode development lokal).");
}

const redis = new Redis({
  host: process.env.REDIS_HOST || '127.0.0.1',
  port: parseInt(process.env.REDIS_PORT as string, 10) || 6379,
  password: redisPassword || undefined,
});

redis.on('connect', () => {
  console.log('STATUS: Berhasil terhubung ke Redis!');
});

redis.on('error', (err) => {
  console.error('STATUS: Koneksi Redis Gagal:', (err as Error).message);
});

export default redis;