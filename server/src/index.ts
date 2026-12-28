import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import apiRoutes from './routes/index.js';
import { errorHandler } from './middleware/error.js';
import { prepareDatabase, requireProductionSecrets } from './startup.js';

const app = express();
const port = Number(process.env.PORT) || 4000;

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

async function main() {
  requireProductionSecrets();
  await prepareDatabase();

  app.listen(port, '0.0.0.0', () => {
    console.log(`Horseed API listening on port ${port}`);
  });
}

main().catch((err) => {
  console.error('[horseed] Fatal startup error:', err);
  process.exit(1);
});