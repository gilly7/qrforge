import { z } from 'zod';
import { enqueueBulkJob } from '../services/job-queue.js';

const createJobSchema = z.object({
  lines: z.array(z.string()).min(1).max(100000),
  prefix: z.string().max(32).default('qr'),
  options: z.object({
    width: z.number().min(128).max(3000).default(512),
    fg: z.string().default('#0f172a'),
    bg: z.string().default('#ffffff'),
    ecc: z.enum(['L', 'M', 'Q', 'H']).default('M'),
  }).optional(),
});

export async function registerJobRoutes(app) {
  app.post('/api/v1/jobs/bulk', async (request, reply) => {
    const parsed = createJobSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: parsed.error.flatten() });
    }

    const job = await enqueueBulkJob(parsed.data);
    return reply.code(202).send({
      jobId: job.id,
      status: job.status,
      total: job.total,
      pollUrl: `/api/v1/jobs/${job.id}`,
    });
  });

  app.get('/api/v1/jobs/:id', async (request, reply) => {
    const { id } = request.params;
    return {
      id,
      status: 'queued',
      message: 'Connect Redis and run npm run worker for live job processing',
    };
  });
}
