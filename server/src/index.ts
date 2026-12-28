import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import apiRoutes from './routes/index.js';
import { errorHandler } from './middleware/error.js';

const app = express();
const port = Number(process.env.PORT) || 4000;

if (process.env.NODE_ENV === 'production' && !process.env.JWT_SECRET?.trim()) {
  console.error('FATAL: JWT_SECRET is required in production. Set it in Coolify / server environment.');
  process.exit(1);
}

app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN ?? 'http://localhost:5173',
    credentials: true,
  }),
);
app.use(express.json());

app.get('/health', (_req, res) => res.json({ ok: true }));
app.use('/api', apiRoutes);
app.use(errorHandler);

app.listen(port, () => {
  console.log(`Horseed API listening on http://localhost:${port}`);
});