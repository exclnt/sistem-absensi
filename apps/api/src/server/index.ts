import cors from 'cors';
import express from 'express';
import { db } from '../db';
import { roles } from '../db/schema';
import { errorHandler } from '../middlewares/error-handler';

const app = express();

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'SIABSEN Core API is running gracefully on Bun!',
  });
});

app.use('/api', (await import('../routes')).default);
app.get('/test-seed', async (req, res) => {
  const data = await db.select().from(roles);
  res.json(data);
});

app.use(errorHandler);

export default app;
