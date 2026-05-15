require('dotenv').config();

const app = require('./src/app');
const { getPool } = require('./src/config/db');

const PORT = Number(process.env.PORT) || 4000;

const start = async () => {
  try {
    await getPool();
    app.listen(PORT, () => {
      console.log(`[server] API listening on http://localhost:${PORT}`);
      console.log(`[server] CORS origin: ${process.env.CORS_ORIGIN || '*'}`);
    });
  } catch (err) {
    console.error('[server] Failed to start:', err.message);
    console.error('Hint: kiểm tra biến môi trường DB_* trong file .env và đảm bảo SQL Server đang chạy.');
    process.exit(1);
  }
};

start();
