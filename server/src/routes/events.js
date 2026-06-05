/** @type {Map<string, { name: string, attendees: object[] }>} */
const events = new Map();

export async function registerEventRoutes(app) {
  app.post('/api/v1/events', async (request, reply) => {
    const { name } = request.body ?? {};
    if (!name) return reply.code(400).send({ error: 'name required' });
    const id = `evt_${Date.now()}`;
    events.set(id, { id, name, attendees: [] });
    return reply.code(201).send({ id, name });
  });

  app.post('/api/v1/events/:id/checkin', async (request, reply) => {
    const event = events.get(request.params.id);
    if (!event) return reply.code(404).send({ error: 'Event not found' });
    const { attendeeId, name } = request.body ?? {};
    const record = { attendeeId: attendeeId ?? `att_${Date.now()}`, name, checkedInAt: new Date().toISOString() };
    event.attendees.push(record);
    return reply.code(201).send(record);
  });

  app.get('/api/v1/events/:id/attendees', async (request, reply) => {
    const event = events.get(request.params.id);
    if (!event) return reply.code(404).send({ error: 'Event not found' });
    return { eventId: request.params.id, name: event.name, attendees: event.attendees, total: event.attendees.length };
  });
}
