import 'dotenv/config';
import app from './app';
import prisma from './config/database';

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await prisma.$connect();
    console.log('✅ Database PostgreSQL (coffeetime_db) terhubung.');

    app.listen(PORT, () => {
      console.log(`🚀 Server CoffeeTime berjalan di http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('❌ Gagal menjalankan server:', error);
    process.exit(1);
  }
};

startServer();