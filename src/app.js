import express from 'express';
import cors from 'cors';
import authRoutes from './routes/authRoutes.js';
import healthStatsRoutes from './routes/healthStatsRoutes.js';
import profileRoutes from './routes/profileRoutes.js';
import remindersRoutes from './routes/remindersRoutes.js';
import notificationsRoutes from './routes/notificationsRoutes.js';
import waterIntakeRoutes from './routes/waterIntakeRoutes.js';
import exerciseRoutes from './routes/exerciseRoutes.js';
import sleepRoutes from './routes/sleepRoutes.js';
import medicationComplianceRoutes from './routes/medicationComplianceRoutes.js';
import foodRoutes from './routes/foodRoutes.js';
import mealLogRoutes from './routes/mealLogRoutes.js';
import nutritionRoutes from './routes/nutritionRoutes.js';
import goalRoutes from './routes/goalRoutes.js';
import vitalSignRoutes from './routes/vitalSignRoutes.js';
import reportRoutes from './routes/reportRoutes.js';
import achievementRoutes from './routes/achievementRoutes.js';
import periodRoutes from './routes/periodRoutes.js';
import symptomRoutes from './routes/symptomRoutes.js';
import friendshipRoutes from './routes/friendshipRoutes.js';
import challengeRoutes from './routes/challengeRoutes.js';
import aiChatRoutes from './routes/aiChatRoutes.js';

const app = express();

app.use(
  cors({
    origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : true,
  })
);
app.use(express.json());

app.get('/health', (_req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRoutes);
app.use('/api/health-stats', healthStatsRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/reminders', remindersRoutes);
app.use('/api/notifications', notificationsRoutes);
app.use('/api/water-intake', waterIntakeRoutes);
app.use('/api/exercises', exerciseRoutes);
app.use('/api/sleep-logs', sleepRoutes);
app.use('/api/reminders', medicationComplianceRoutes);
app.use('/api/foods', foodRoutes);
app.use('/api/meal-logs', mealLogRoutes);
app.use('/api/nutrition', nutritionRoutes);
app.use('/api/goals', goalRoutes);
app.use('/api/vitals', vitalSignRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/achievements', achievementRoutes);
app.use('/api/period-logs', periodRoutes);
app.use('/api/period', periodRoutes);
app.use('/api/symptoms', symptomRoutes);
app.use('/api/friends', friendshipRoutes);
app.use('/api/challenges', challengeRoutes);
app.use('/api/ai', aiChatRoutes);

app.use((err, _req, res, _next) => {
  console.error('Unhandled error', err);
  res.status(500).json({ message: 'Internal server error' });
});

export default app;
