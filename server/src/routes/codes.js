import { z } from 'zod';
import { nanoid } from 'nanoid';

const createCodeSchema = z.object({
  label: z.string().min(1),
  type: z.string().default('url'),
  isDynamic: z.boolean().default(false),
  staticPayload: z.string().optional(),
  destinationUrl: z.string().url().optional(),
  folderId: z.string().optional(),
  tags: z.array(z.string()).optional(),
});

/** @type {Map<string, object>} */
const codeStore = new Map();

export async function registerCodeRoutes(app) {
  app.post('/api/v1/codes', async (request, reply) => {
    const parsed = createCodeSchema.safeParse(request.body);
    if (!parsed.success) return reply.code(400).send({ error: parsed.error.flatten() });

    const shortId = nanoid(8);
    const code = {
      id: nanoid(),
      shortId,
      ...parsed.data,
      status: 'active',
      createdAt: new Date().toISOString(),
      redirectUrl: `https://qrforge.app/r/${shortId}`,
    };
    codeStore.set(shortId, code);
    return reply.code(201).send(code);
  });

  app.get('/api/v1/codes', async () => ({
    items: [...codeStore.values()],
    total: codeStore.size,
  }));

  app.get('/api/v1/codes/:shortId', async (request, reply) => {
    const code = codeStore.get(request.params.shortId);
    if (!code) return reply.code(404).send({ error: 'Not found' });
    return code;
  });

  app.patch('/api/v1/codes/:shortId', async (request, reply) => {
    const code = codeStore.get(request.params.shortId);
    if (!code) return reply.code(404).send({ error: 'Not found' });
    const updated = { ...code, ...request.body, updatedAt: new Date().toISOString() };
    if (request.body.destinationUrl) {
      updated.destinations = [
        ...(code.destinations ?? []),
        { url: request.body.destinationUrl, version: (code.destinations?.length ?? 0) + 1, isCurrent: true },
      ];
    }
    codeStore.set(request.params.shortId, updated);
    return updated;
  });

  app.post('/api/v1/codes/:shortId/duplicate', async (request, reply) => {
    const code = codeStore.get(request.params.shortId);
    if (!code) return reply.code(404).send({ error: 'Not found' });
    const shortId = nanoid(8);
    const copy = { ...code, id: nanoid(), shortId, label: `${code.label} (copy)` };
    codeStore.set(shortId, copy);
    return reply.code(201).send(copy);
  });

  app.post('/api/v1/codes/:shortId/archive', async (request, reply) => {
    const code = codeStore.get(request.params.shortId);
    if (!code) return reply.code(404).send({ error: 'Not found' });
    code.status = 'archived';
    codeStore.set(request.params.shortId, code);
    return code;
  });
}
