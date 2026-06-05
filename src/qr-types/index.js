/** @typedef {{ id: string, label: string, fields: { key: string, label: string, type?: string, placeholder?: string, required?: boolean }[] }} QrTypeDef */

/** @type {QrTypeDef[]} */
export const QR_TYPES = [
  {
    id: 'url',
    label: 'URL',
    fields: [{ key: 'url', label: 'URL', type: 'url', placeholder: 'https://example.com', required: true }],
  },
  {
    id: 'text',
    label: 'Plain Text',
    fields: [{ key: 'text', label: 'Text', type: 'textarea', placeholder: 'Your message', required: true }],
  },
  {
    id: 'email',
    label: 'Email',
    fields: [
      { key: 'to', label: 'Email address', type: 'email', placeholder: 'user@example.com', required: true },
      { key: 'subject', label: 'Subject', placeholder: 'Optional subject' },
      { key: 'body', label: 'Body', type: 'textarea', placeholder: 'Optional message' },
    ],
  },
  {
    id: 'phone',
    label: 'Phone',
    fields: [{ key: 'number', label: 'Phone number', placeholder: '+15551234567', required: true }],
  },
  {
    id: 'sms',
    label: 'SMS',
    fields: [
      { key: 'number', label: 'Phone number', placeholder: '+15551234567', required: true },
      { key: 'message', label: 'Message', type: 'textarea', placeholder: 'Optional SMS body' },
    ],
  },
  {
    id: 'wifi',
    label: 'WiFi',
    fields: [
      { key: 'ssid', label: 'Network name (SSID)', required: true },
      { key: 'password', label: 'Password', type: 'password' },
      { key: 'encryption', label: 'Encryption', placeholder: 'WPA' },
      { key: 'hidden', label: 'Hidden network', type: 'checkbox' },
    ],
  },
  {
    id: 'vcard',
    label: 'vCard / Contact',
    fields: [
      { key: 'firstName', label: 'First name', required: true },
      { key: 'lastName', label: 'Last name' },
      { key: 'phone', label: 'Phone' },
      { key: 'email', label: 'Email', type: 'email' },
      { key: 'org', label: 'Organization' },
      { key: 'title', label: 'Job title' },
      { key: 'url', label: 'Website', type: 'url' },
    ],
  },
  {
    id: 'geo',
    label: 'Location (Geo)',
    fields: [
      { key: 'lat', label: 'Latitude', placeholder: '37.7749', required: true },
      { key: 'lng', label: 'Longitude', placeholder: '-122.4194', required: true },
      { key: 'query', label: 'Place name (optional)' },
    ],
  },
  {
    id: 'event',
    label: 'Event (iCal)',
    fields: [
      { key: 'summary', label: 'Event title', required: true },
      { key: 'location', label: 'Location' },
      { key: 'start', label: 'Start (YYYYMMDDTHHMMSS)', placeholder: '20260615T090000', required: true },
      { key: 'end', label: 'End (YYYYMMDDTHHMMSS)', placeholder: '20260615T170000', required: true },
      { key: 'description', label: 'Description', type: 'textarea' },
    ],
  },
  {
    id: 'raw',
    label: 'Raw payload',
    fields: [{ key: 'raw', label: 'Encoded content', type: 'textarea', required: true }],
  },
];

export function getQrType(id) {
  return QR_TYPES.find((t) => t.id === id) ?? QR_TYPES[0];
}

function escapeVcard(value) {
  return String(value ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\n/g, '\\n');
}

/**
 * @param {string} typeId
 * @param {Record<string, string | boolean>} fields
 * @returns {string}
 */
export function encodePayload(typeId, fields) {
  switch (typeId) {
    case 'url':
      return String(fields.url ?? '').trim();
    case 'text':
      return String(fields.text ?? '').trim();
    case 'email': {
      const to = String(fields.to ?? '').trim();
      const subject = String(fields.subject ?? '').trim();
      const body = String(fields.body ?? '').trim();
      let payload = `mailto:${to}`;
      const params = [];
      if (subject) params.push(`subject=${encodeURIComponent(subject)}`);
      if (body) params.push(`body=${encodeURIComponent(body)}`);
      if (params.length) payload += `?${params.join('&')}`;
      return payload;
    }
    case 'phone':
      return `tel:${String(fields.number ?? '').trim()}`;
    case 'sms': {
      const num = String(fields.number ?? '').trim();
      const msg = String(fields.message ?? '').trim();
      return msg ? `sms:${num}?body=${encodeURIComponent(msg)}` : `sms:${num}`;
    }
    case 'wifi': {
      const enc = String(fields.encryption ?? 'WPA').trim() || 'nopass';
      const ssid = String(fields.ssid ?? '').trim();
      const pass = String(fields.password ?? '');
      const hidden = fields.hidden === true || fields.hidden === 'true';
      return `WIFI:T:${enc};S:${ssid};P:${pass};${hidden ? 'H:true;' : ''};`;
    }
    case 'vcard': {
      const lines = ['BEGIN:VCARD', 'VERSION:3.0'];
      const fn = [fields.firstName, fields.lastName].filter(Boolean).join(' ');
      if (fn) lines.push(`FN:${escapeVcard(fn)}`);
      if (fields.firstName) lines.push(`N:${escapeVcard(fields.lastName)};${escapeVcard(fields.firstName)};;;`);
      if (fields.phone) lines.push(`TEL:${escapeVcard(fields.phone)}`);
      if (fields.email) lines.push(`EMAIL:${escapeVcard(fields.email)}`);
      if (fields.org) lines.push(`ORG:${escapeVcard(fields.org)}`);
      if (fields.title) lines.push(`TITLE:${escapeVcard(fields.title)}`);
      if (fields.url) lines.push(`URL:${escapeVcard(fields.url)}`);
      lines.push('END:VCARD');
      return lines.join('\n');
    }
    case 'geo': {
      const lat = String(fields.lat ?? '').trim();
      const lng = String(fields.lng ?? '').trim();
      const query = String(fields.query ?? '').trim();
      return query ? `geo:${lat},${lng}?q=${encodeURIComponent(query)}` : `geo:${lat},${lng}`;
    }
    case 'event': {
      const summary = String(fields.summary ?? '').trim();
      const location = String(fields.location ?? '').trim();
      const start = String(fields.start ?? '').trim();
      const end = String(fields.end ?? '').trim();
      const description = String(fields.description ?? '').trim();
      const lines = [
        'BEGIN:VEVENT',
        `SUMMARY:${summary}`,
        `DTSTART:${start}`,
        `DTEND:${end}`,
      ];
      if (location) lines.push(`LOCATION:${location}`);
      if (description) lines.push(`DESCRIPTION:${description}`);
      lines.push('END:VEVENT');
      return lines.join('\n');
    }
    case 'raw':
      return String(fields.raw ?? '').trim();
    default:
      return '';
  }
}

/**
 * @param {string} typeId
 * @param {Record<string, string | boolean>} fields
 * @returns {string}
 */
export function payloadSummary(typeId, fields) {
  const type = getQrType(typeId);
  const payload = encodePayload(typeId, fields);
  if (!payload) return '';
  if (payload.length <= 80) return payload;
  return `${type.label}: ${payload.slice(0, 77)}…`;
}

/**
 * @param {string} typeId
 * @returns {Record<string, string | boolean>}
 */
export function defaultFields(typeId) {
  const type = getQrType(typeId);
  /** @type {Record<string, string | boolean>} */
  const out = {};
  for (const f of type.fields) {
    if (f.type === 'checkbox') out[f.key] = false;
    else if (typeId === 'url' && f.key === 'url') out[f.key] = 'https://example.com';
    else out[f.key] = '';
  }
  return out;
}
