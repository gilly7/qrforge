import { nanoid } from 'nanoid';

/** @type {Map<string, object>} */
const jobs = new Map();

/**
 * @param {{ lines: string[], prefix: string, options?: object }} data
 */
export async function enqueueBulkJob(data) {
  const id = nanoid();
  const job = {
    id,
    status: 'queued',
    total: data.lines.length,
    completed: 0,
    prefix: data.prefix,
    options: data.options,
    createdAt: new Date().toISOString(),
  };
  jobs.set(id, job);
  return job;
}

export function getJob(id) {
  return jobs.get(id);
}
