import Fastify from 'fastify';
import cors from '@fastify/cors';
import { registerJobRoutes } from './routes/jobs.js';
import { registerCodeRoutes } from './routes/codes.js';
import { registerRedirectRoutes } from './routes/redirect.js';
import { registerAnalyticsRoutes } from './routes/analytics.js';
import { registerWebhookRoutes } from './routes/webhooks.js';
import { registerLabelRoutes } from './routes/labels.js';
import { registerEventRoutes } from './routes/events.js';
import { registerInventoryRoutes } from './routes/inventory.js';
import { registerAiRoutes } from './routes/ai.js';

const app = Fastify({ logger: true });
await app.register(cors, { origin: true });

app.get('/health', async () => ({ status: 'ok', service: 'qrforge-api' }));

await registerJobRoutes(app);
await registerCodeRoutes(app);
await registerRedirectRoutes(app);
await registerAnalyticsRoutes(app);
await registerWebhookRoutes(app);
await registerLabelRoutes(app);
await registerEventRoutes(app);
await registerInventoryRoutes(app);
await registerAiRoutes(app);

const port = Number(process.env.PORT ?? 3001);
const host = process.env.HOST ?? '0.0.0.0';

app.listen({ port, host }).catch((err) => {
  app.log.error(err);
  process.exit(1);
});
