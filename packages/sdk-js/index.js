export class QRForgeClient {
  /**
   * @param {{ apiKey?: string, baseUrl?: string }} options
   */
  constructor(options = {}) {
    this.apiKey = options.apiKey ?? '';
    this.baseUrl = (options.baseUrl ?? 'http://localhost:3001').replace(/\/$/, '');
  }

  async request(method, path, body) {
    const res = await fetch(`${this.baseUrl}${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(this.apiKey ? { Authorization: `Bearer ${this.apiKey}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error ?? res.statusText);
    }
    return res.json();
  }

  createCode(data) {
    return this.request('POST', '/api/v1/codes', data);
  }

  listCodes() {
    return this.request('GET', '/api/v1/codes');
  }

  createBulkJob(lines, options = {}) {
    return this.request('POST', '/api/v1/jobs/bulk', { lines, ...options });
  }

  getJob(jobId) {
    return this.request('GET', `/api/v1/jobs/${jobId}`);
  }

  getAnalytics(shortId) {
    return this.request('GET', `/api/v1/analytics/${shortId}/summary`);
  }

  createWebhook(url, events) {
    return this.request('POST', '/api/v1/webhooks', { url, events });
  }

  aiAssistant(prompt, csvHeaders) {
    return this.request('POST', '/api/v1/ai/assistant', { prompt, csvHeaders });
  }
}
