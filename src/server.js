import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const PORT = process.env.PORT || 4000;

(async () => {
  try {
    const { default: app } = await import('./app.js');
    const { testConnection } = await import('./config/db.js');
    await testConnection();
    console.log('Connected to MySQL');
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Smart Health Assistant API running on port ${PORT}`);
    });

    const { startReminderScheduler } = await import('./scheduler/reminderScheduler.js');
    startReminderScheduler();
  } catch (err) {
    console.error('MySQL connection failed:', err?.message || err);
  }
})();
