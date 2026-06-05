import { nanoid } from 'nanoid';

/** @type {Map<string, object>} */
const webhooks = new Map();

export async function registerWebhookRoutes(app) {
  app.post('/api/v1/webhooks', async (request, reply) => {
    const { url, events } = request.body ?? {};
    if (!url) return reply.code(400).send({ error: 'url required' });
    const id = nanoid();
    const hook = { id, url, events: events ?? ['scan'], secret: nanoid(32), createdAt: new Date().toISOString() };
    webhooks.set(id, hook);
    return reply.code(201).send(hook);
  });

  app.get('/api/v1/webhooks', async () => ({ items: [...webhooks.values()] }));

  app.post('/api/v1/integrations/zapier/subscribe', async (request, reply) => {
    const { hookUrl, event } = request.body ?? {};
    if (!hookUrl) return reply.code(400).send({ error: 'hookUrl required' });
    return reply.code(201).send({ subscribed: true, hookUrl, event: event ?? 'scan' });
  });
}
