export async function registerAnalyticsRoutes(app) {
  app.get('/api/v1/analytics/:shortId/summary', async (request) => {
    const { shortId } = request.params;
    return {
      shortId,
      totalScans: 0,
      uniqueScans: 0,
      byDay: [],
      byCountry: [],
      byDevice: [],
      message: 'Connect Postgres ScanEvent table for live analytics',
    };
  });

  app.get('/api/v1/analytics/:shortId/export.csv', async (request, reply) => {
    const { shortId } = request.params;
    const csv = 'timestamp,country,city,device,os,browser\n';
    reply.header('Content-Type', 'text/csv');
    reply.header('Content-Disposition', `attachment; filename="${shortId}-scans.csv"`);
    return csv;
  });

  app.post('/api/v1/analytics/:shortId/integrations/ga4', async (request, reply) => {
    const { measurementId } = request.body ?? {};
    if (!measurementId) return reply.code(400).send({ error: 'measurementId required' });
    return { configured: true, measurementId, shortId: request.params.shortId };
  });

  app.post('/api/v1/analytics/:shortId/integrations/pixel', async (request, reply) => {
    const { pixelId } = request.body ?? {};
    if (!pixelId) return reply.code(400).send({ error: 'pixelId required' });
    return { configured: true, pixelId, shortId: request.params.shortId };
  });
}
