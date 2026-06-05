/** @type {Map<string, { serial: string, status: string, updatedAt: string }>} */
const assets = new Map();

export async function registerInventoryRoutes(app) {
  app.post('/api/v1/inventory/assets', async (request, reply) => {
    const { serial, status } = request.body ?? {};
    if (!serial) return reply.code(400).send({ error: 'serial required' });
    const asset = { serial, status: status ?? 'in_stock', updatedAt: new Date().toISOString() };
    assets.set(serial, asset);
    return reply.code(201).send(asset);
  });

  app.patch('/api/v1/inventory/assets/:serial', async (request, reply) => {
    const asset = assets.get(request.params.serial);
    if (!asset) return reply.code(404).send({ error: 'Asset not found' });
    const updated = { ...asset, ...request.body, updatedAt: new Date().toISOString() };
    assets.set(request.params.serial, updated);
    return updated;
  });

  app.get('/api/v1/inventory/assets', async () => ({
    items: [...assets.values()],
    total: assets.size,
  }));
}
