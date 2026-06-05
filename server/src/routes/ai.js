import { z } from 'zod';

const assistantSchema = z.object({
  prompt: z.string().min(1),
  csvHeaders: z.array(z.string()).optional(),
});

export async function registerAiRoutes(app) {
  app.post('/api/v1/ai/assistant', async (request, reply) => {
    const parsed = assistantSchema.safeParse(request.body);
    if (!parsed.success) return reply.code(400).send({ error: parsed.error.flatten() });

    const { prompt, csvHeaders } = parsed.data;
    return {
      suggestion: {
        action: 'bulk_generate',
        count: 1000,
        prefix: 'product',
        column: csvHeaders?.[0] ?? 'url',
        template: 'rounded',
        summary: `Based on: "${prompt.slice(0, 120)}" — configure OpenAI/Claude API key for live suggestions`,
      },
    };
  });
}
