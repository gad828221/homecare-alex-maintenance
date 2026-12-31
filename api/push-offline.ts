type RequestLike = {
  method?: string;
  body?: unknown;
  headers?: Record<string, string | undefined>;
};

type ResponseLike = {
  status: (code: number) => ResponseLike;
  json: (body: unknown) => void;
  setHeader?: (name: string, value: string) => void;
  end?: () => void;
};

type Tag = { key: string; value: string };

const APP_ID = (process.env.ONESIGNAL_APP_ID || '9abc8506-3935-44a8-b044-3117e77d26dc').replace(/[^a-zA-Z0-9-]/g, '');
const ALLOWED_EVENTS = new Set(['new_order', 'order_status_changed', 'collection_pending', 'system_alert']);
const ALLOWED_ORIGINS = new Set(['https://www.maintenanceguide.life', 'https://maintenanceguide.life']);
const SITE = 'https://www.maintenanceguide.life';
const DEFAULT_URL = '/internal/offline-p3kk9d2jy2lphqn7ksg74peo.html';

const cleanStrings = (value: unknown, max = 5): string[] => {
  if (!Array.isArray(value)) return [];
  return [
    ...new Set(
      value
        .filter((item): item is string | number => typeof item === 'string' || typeof item === 'number')
        .map((item) => String(item).trim())
        .filter(Boolean)
        .slice(0, max)
    ),
  ];
};

const cleanTags = (value: unknown): Tag[] => {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is Tag => !!item && typeof item === 'object')
    .map((item) => ({ key: String(item.key || '').trim(), value: String(item.value || '').trim() }))
    .filter((item) => item.key && item.value)
    .slice(0, 5);
};

const roleFilters = (roles: string[]): Array<Record<string, string>> => {
  const filters: Array<Record<string, string>> = [];
  roles.forEach((role, index) => {
    if (index > 0) filters.push({ operator: 'OR' });
    filters.push({ field: 'tag', key: 'role', relation: '=', value: role });
  });
  return filters;
};

const tagFilters = (tags: Tag[]): Array<Record<string, string>> => {
  const filters: Array<Record<string, string>> = [];
  tags.forEach((tag, index) => {
    if (index > 0) filters.push({ operator: 'AND' });
    filters.push({ field: 'tag', key: tag.key, relation: '=', value: tag.value });
  });
  return filters;
};

export default async function handler(req: RequestLike, res: ResponseLike) {
  const origin = req.headers?.origin;

  if (!origin || !ALLOWED_ORIGINS.has(origin)) {
    res.status(403).json({ error: 'Origin not allowed' });
    return;
  }

  if (res.setHeader) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  }

  if (req.method === 'OPTIONS') {
    res.status(204).end?.();
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method Not Allowed' });
    return;
  }

  let apiKey = process.env.ONESIGNAL_API_KEY || process.env.ONESIGNAL_REST_API_KEY || process.env.REST_API_KEY;
  if (!apiKey) {
    res.status(503).json({ error: 'Push key missing' });
    return;
  }
  apiKey = apiKey.replace(/[^a-zA-Z0-9_-]/g, '');

  const body = (req.body || {}) as Record<string, unknown>;
  const title = typeof body.title === 'string' ? body.title.trim().slice(0, 120) : '';
  const message = typeof body.message === 'string' ? body.message.trim().slice(0, 300) : '';
  const event = typeof body.event === 'string' ? body.event : '';
  const roles = cleanStrings(body.roles, 3);
  const tags = cleanTags(body.tags);

  if (!title || !message || !ALLOWED_EVENTS.has(event)) {
    res.status(400).json({ error: 'title, message and a supported event are required' });
    return;
  }

  const actor = typeof body.actor === 'string' ? body.actor : 'owner';
  if (actor !== 'owner') {
    const adminIndex = roles.indexOf('admin');
    if (adminIndex !== -1) roles.splice(adminIndex, 1);
  }

  if (roles.length === 0 && tags.length === 0) {
    res.status(200).json({ success: true, skipped: 'no targets after actor filter', actor });
    return;
  }

  let deepLink = SITE + DEFAULT_URL;
  if (typeof body.url === 'string' && /^\/(internal|t|tech)\/[A-Za-z0-9._-]+$/.test(body.url)) {
    deepLink = SITE + body.url;
  }

  const audiences: Array<Record<string, unknown>> = [];
  if (roles.length > 0) audiences.push({ filters: roleFilters(roles), target_channel: 'push' });
  if (tags.length > 0) audiences.push({ filters: tagFilters(tags), target_channel: 'push' });

  const buildPayload = (audience: Record<string, unknown>) => ({
    app_id: APP_ID,
    ...audience,
    headings: { en: title, ar: title },
    contents: { en: message, ar: message },
    url: deepLink,
    chrome_web_icon: `${SITE}/pwa-192.png`,
    chrome_web_badge: `${SITE}/pwa-192.png`,
    firefox_icon: `${SITE}/pwa-192.png`,
    priority: 10,
    web_push_priority: 10,
    ttl: 300,
    android_group: event,
    web_push_require_interaction: true,
  });

  const sendAll = (endpoint: string, authHeader: string) =>
    Promise.all(
      audiences.map((audience) =>
        fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: authHeader },
          body: JSON.stringify(buildPayload(audience)),
        })
      )
    );

  try {
    let responses = await sendAll('https://api.onesignal.com/notifications', `Key ${apiKey}`);
    if (responses.some((response) => response.status === 401 || response.status === 403)) {
      responses = await sendAll('https://onesignal.com/api/v1/notifications', `Key ${apiKey}`);
    }

    const results: any[] = await Promise.all(responses.map((response) => response.json().catch(() => ({}))));
    const failedIndex = responses.findIndex((response) => !response.ok);

    if (failedIndex !== -1) {
      res.status(responses[failedIndex].status).json({
        error: 'OneSignal rejected the notification',
        details: results[failedIndex],
      });
      return;
    }

    res.status(200).json({ success: true, ids: results.map((result) => result && result.id).filter(Boolean) });
  } catch (error) {
    console.error('offline push failed:', error);
    res.status(500).json({ error: 'Push failed' });
  }
}
