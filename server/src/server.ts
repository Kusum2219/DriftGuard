import 'dotenv/config';

import app from './app';
import prisma from './config/prisma';

const PORT = Number(process.env.PORT) || 5000;

async function startServer() {
  try {
    await prisma.$connect();

    console.log('PostgreSQL connected successfully.');

    app.listen(PORT, () => {
      console.log(`DriftGuard server running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    await prisma.$disconnect();
    process.exit(1);
  }
}

startServer();