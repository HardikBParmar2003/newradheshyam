import 'dotenv/config';
import app from './src/app';
import prisma from './src/config/db';
// import './src/jobs/reminderCron';

const PORT = process.env.PORT || 5000;

// Test DB Connection
prisma.$queryRaw`SELECT NOW()`
  .then((res: any) => {
    console.log('PostgreSQL Connected successfully:', res[0].now);
  })
  .catch((err: any) => {
    console.error('Database Connection Error:', err.message);
  });

app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});
