import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import apiRoutes from './routes/index.js';
import { errorHandler } from './middleware/error.js';
import { prepareDatabase, requireProductionSecrets } from './startup.js';
import { resolveCorsOrigin } from './lib/corsOrigin.js';

const app = express();
const port = Number(process.env.PORT) || 4000;

app.set('trust proxy', 1);

app.use(helmet());
app.use(
  cors({
    origin: resolveCorsOrigin(),
    credentials: true,
  }),
);
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ ok: true });
});

app.use('/api', apiRoutes);
app.use(errorHandler);

async function main() {
  requireProductionSecrets();

  await new Promise<void>((resolve) => {
    app.listen(port, '0.0.0.0', () => {
      console.log(`[horseed] HTTP server listening on port ${port}`);
      resolve();
    });
  });

  await prepareDatabase();
  console.log('[horseed] Ready — API and database are up');
}

main().catch((err) => {
  console.error('[horseed] Fatal startup error:', err);
  process.exit(1);
});