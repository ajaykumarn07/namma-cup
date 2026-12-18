// Thin hosting adapter: all menu, auth, pricing and order logic stays in the
// repository's Express API. A configured café is never replaced on failure.
import { randomBytes } from 'node:crypto';
import { request as httpRequest } from 'node:http';
import { request as httpsRequest } from 'node:https';

let hostedApp;
async function openHostedPreview() {
  // Isolate both the temporary DB and its signing key to this function instance.
  // Production café sessions and persistent data remain on the configured host.
  process.env.JWT_SECRET = randomBytes(32).toString('hex');
  const [{ createApp }, { openDb }, { seedProducts, migratePricesToInr, seedAdmin }, { config }] = await Promise.all([
    import('../server/src/app.js'), import('../server/src/db.js'),
    import('../server/src/seed.js'), import('../server/src/config.js'),
  ]);
  const db = openDb(':memory:');
  seedProducts(db);
  migratePricesToInr(db);
  if (config.adminPassword) seedAdmin(db);
  return createApp(db);
}

function forwardToCafe(origin, req, res) {
  const target = new URL(origin);
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(target.hostname);
  if ((target.protocol !== 'https:' && !(local && target.protocol === 'http:')) ||
      target.username || target.password || target.pathname !== '/' || target.search ||
      target.hash || target.host === req.headers.host) {
    throw new Error('Invalid café server origin');
  }
  const headers = { accept: 'application/json' };
  // Send only the café session cookie, never unrelated hosting/analytics cookies.
  const token = (req.headers.cookie || '').split(';').map(c => c.trim()).find(c => c.startsWith('ec_token='));
  if (token) headers.cookie = token;
  if (req.headers['content-type']) headers['content-type'] = req.headers['content-type'];
  return new Promise((resolve, reject) => {
    const send = target.protocol === 'https:' ? httpsRequest : httpRequest;
    const upstream = send(target.origin + req.url, { method: req.method, headers }, response => {
      res.statusCode = response.statusCode || 502;
      for (const key of ['content-type', 'set-cookie', 'retry-after', 'content-encoding']) {
        if (response.headers[key]) res.setHeader(key, response.headers[key]);
      }
      response.on('error', reject);
      response.pipe(res);
      res.once('finish', resolve);
    });
    upstream.setTimeout(12000, () => upstream.destroy(new Error('Café timed out')));
    upstream.on('error', reject);
    if (req.body !== undefined && req.body !== null) {
      upstream.end(typeof req.body === 'string' || Buffer.isBuffer(req.body) ? req.body : JSON.stringify(req.body));
    } else req.pipe(upstream);
  });
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  try {
    const url = new URL(req.url, 'http://localhost');
    const route = url.searchParams.get('__namma_route');
    if (route !== null) {
      url.pathname = `/api/${route}`;
      url.searchParams.delete('__namma_route');
    }
    if (!url.pathname.startsWith('/api/')) throw new Error('Invalid API path');
    req.url = url.pathname + url.search;
    if (process.env.NAMMA_SERVER_ORIGIN) {
      return await forwardToCafe(process.env.NAMMA_SERVER_ORIGIN, req, res);
    }
    res.setHeader('X-Namma-Storage', 'temporary');
    hostedApp ||= openHostedPreview().catch(error => { hostedApp = undefined; throw error; });
    return (await hostedApp)(req, res);
  } catch {
    if (res.headersSent) return res.end();
    res.statusCode = 503;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'The café server is unavailable. Please try again.' }));
  }
}
