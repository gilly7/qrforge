import { z } from 'zod';

const labelSchema = z.object({
  template: z.enum(['avery-5160', 'a4-3x8', 'custom']),
  widthMm: z.number().optional(),
  heightMm: z.number().optional(),
  codesPerSheet: z.number().min(1).max(50).default(30),
  items: z.array(z.object({
    payload: z.string(),
    label: z.string().optional(),
  })),
  bleed: z.boolean().default(false),
  cropMarks: z.boolean().default(false),
});

export async function registerLabelRoutes(app) {
  app.post('/api/v1/labels/preview', async (request, reply) => {
    const parsed = labelSchema.safeParse(request.body);
    if (!parsed.success) return reply.code(400).send({ error: parsed.error.flatten() });

    const { template, items, codesPerSheet } = parsed.data;
    const sheets = Math.ceil(items.length / codesPerSheet);
    return {
      template,
      sheets,
      items: items.length,
      previewUrl: null,
      message: 'PDF generation via pdf-lib in worker — stub preview',
    };
  });

  app.post('/api/v1/labels/pdf', async (request, reply) => {
    const parsed = labelSchema.safeParse(request.body);
    if (!parsed.success) return reply.code(400).send({ error: parsed.error.flatten() });
    return reply.code(202).send({
      jobId: `label-${Date.now()}`,
      status: 'queued',
      message: 'Label PDF job enqueued',
    });
  });
}
