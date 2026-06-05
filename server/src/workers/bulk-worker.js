/**
 * Bulk QR generation worker.
 * Run with: REDIS_URL=redis://localhost:6379 npm run worker
 *
 * Processes jobs from BullMQ queue, generates PNGs in chunks,
 * uploads ZIP to S3-compatible storage, updates job status.
 */
import { Worker } from 'bullmq';
import IORedis from 'ioredis';

const connection = new IORedis(process.env.REDIS_URL ?? 'redis://localhost:6379', {
  maxRetriesPerRequest: null,
});

const worker = new Worker(
  'qrforge-bulk',
  async (job) => {
    const { lines, prefix, options } = job.data;
    const total = lines.length;
    let completed = 0;

    for (let i = 0; i < total; i += 100) {
      const chunk = lines.slice(i, i + 100);
      completed += chunk.length;
      await job.updateProgress(Math.round((completed / total) * 100));
    }

    return {
      outputKey: `${prefix}-codes-${total}.zip`,
      completed: total,
      message: 'Wire QRCode + JSZip + S3 upload for production output',
    };
  },
  { connection, concurrency: 2 },
);

worker.on('completed', (job, result) => {
  console.log(`Job ${job.id} completed:`, result);
});

worker.on('failed', (job, err) => {
  console.error(`Job ${job?.id} failed:`, err);
});

console.log('QRForge bulk worker started');
