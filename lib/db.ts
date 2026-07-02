import postgres from 'postgres';

// Satu koneksi dipakai ulang selama function masih "hangat" (warm),
// supaya tidak buka koneksi baru di setiap request.
declare global {
  // eslint-disable-next-line no-var
  var __sql: ReturnType<typeof postgres> | undefined;
}

function createConnection() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error(
      'DATABASE_URL belum diset. Tambahkan di Environment Variables Vercel atau file .env.local'
    );
  }
  return postgres(connectionString, {
    ssl: 'require',
    max: 5,
  });
}

export const sql = globalThis.__sql ?? createConnection();

if (process.env.NODE_ENV !== 'production') {
  globalThis.__sql = sql;
}
