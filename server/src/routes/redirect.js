/** @type {Map<string, { destinationUrl: string, scanCount: number }>} */
const redirectStore = new Map();

/** @type {object[]} */
const scanLog = [];

export async function registerRedirectRoutes(app) {
  app.get('/r/:shortId', async (request, reply) => {
    const { shortId } = request.params;
    const entry = redirectStore.get(shortId);

    const event = {
      shortId,
      ip: request.ip,
      userAgent: request.headers['user-agent'],
      at: new Date().toISOString(),
    };
    scanLog.push(event);

    if (!entry) {
      return reply.code(404).type('text/html').send('<h1>QR code not found</h1>');
    }

    entry.scanCount += 1;
    return reply.redirect(entry.destinationUrl, 302);
  });

  app.post('/api/v1/redirects', async (request, reply) => {
    const { shortId, destinationUrl } = request.body ?? {};
    if (!shortId || !destinationUrl) {
      return reply.code(400).send({ error: 'shortId and destinationUrl required' });
    }
    redirectStore.set(shortId, { destinationUrl, scanCount: 0 });
    return reply.code(201).send({ shortId, destinationUrl });
  });

  app.get('/api/v1/redirects/:shortId/scans', async (request) => {
    const { shortId } = request.params;
    const scans = scanLog.filter((s) => s.shortId === shortId);
    const entry = redirectStore.get(shortId);
    return {
      shortId,
      totalScans: entry?.scanCount ?? scans.length,
      uniqueScans: scans.length,
      recent: scans.slice(-50),
    };
  });
}
