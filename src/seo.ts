/**
 * Crawler support for the SSR server: robots.txt, a per-store sitemap.xml and X-Robots-Tag for private pages.
 * Each store (vendor) is identified by the request host, exactly like the storefront does with X-Store-Domain.
 */
import type { NextFunction, Request, Response } from 'express';
import { environment } from './environments/environment';

const API_BASE_URL = (process.env['API_BASE_URL'] || environment.apiBaseUrl).replace(/\/?$/, '/');
const SITEMAP_TTL_MS = 10 * 60 * 1000;
const HOST_PATTERN = /^[a-z0-9.-]+(:\d+)?$/i;

/** Admin, account and checkout pages: never indexed, and robots.txt asks crawlers to skip them. */
const PRIVATE_PATHS = [
  '/login',
  '/impersonate',
  '/carts',
  '/buyOrders',
  '/wishLists',
  '/appUsers',
  '/forgetPasswords',
  '/vendors',
  '/vendorConfigurations',
  '/vendorConfigurationDesigns',
  '/webTemplates',
  '/seos',
  '/roles',
  '/roleDetails',
  '/importDatas',
  '/otps',
];

const STATIC_PAGES = [
  '/home',
  '/product',
  '/blogs',
  '/brands',
  '/categories',
  '/collections',
  '/faqs',
  '/contacts',
  '/abouts',
  '/privacy-policy',
  '/terms-conditions',
];

/** Entities whose records have a public page: [API controller, URL prefix]. Records without a slug are skipped. */
const SITEMAP_ENTITIES: [string, string][] = [
  ['Product', '/product/'],
  ['Blog', '/blogs/'],
  ['Category', '/product/category/'],
  ['Brand', '/product/brand/'],
  ['Collection', '/product/collection/'],
];

const sitemapCache = new Map<string, { expires: number; xml: string }>();

function requestHost(req: Request): string | null {
  const host = req.get('host') ?? '';
  return HOST_PATTERN.test(host) ? host : null;
}

function requestOrigin(req: Request, host: string): string {
  const proto = req.get('x-forwarded-proto')?.split(',')[0].trim() || req.protocol;
  return `${proto}://${host}`;
}

function isPrivatePath(path: string): boolean {
  return PRIVATE_PATHS.some((p) => path === p || path.startsWith(p + '/'));
}

function escapeXml(value: string): string {
  return value.replace(/[<>&'"]/g, (c) => `&#${c.charCodeAt(0)};`);
}

async function fetchSlugs(controller: string, storeDomain: string): Promise<string[]> {
  try {
    const response = await fetch(`${API_BASE_URL}${controller}/Get`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Store-Domain': storeDomain },
      body: JSON.stringify({ condition: {} }),
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return [];
    const body = (await response.json()) as { data?: { slug?: string | null }[] };
    return (body.data ?? []).map((r) => r.slug?.trim() ?? '').filter(Boolean);
  } catch {
    // The API may be down, or requires login for this store: the sitemap then lists the static pages only.
    return [];
  }
}

async function buildSitemap(origin: string, storeDomain: string): Promise<string> {
  const groups = await Promise.all(
    SITEMAP_ENTITIES.map(async ([controller, prefix]) =>
      (await fetchSlugs(controller, storeDomain)).map((slug) => prefix + encodeURIComponent(slug)),
    ),
  );
  const paths = [...STATIC_PAGES, ...groups.flat()];
  const urls = paths.map((p) => `  <url><loc>${escapeXml(origin + p)}</loc></url>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

/** Serves /robots.txt and /sitemap.xml, and marks private pages noindex (all pages when crawling is off). Register before the static/SSR handlers. */
export function seoMiddleware(req: Request, res: Response, next: NextFunction): void {
  // environment.seoCrawling off: everything is noindex, robots.txt disallows all and there is no sitemap.
  if (!environment.seoCrawling || isPrivatePath(req.path)) {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  }

  if (req.path !== '/robots.txt' && req.path !== '/sitemap.xml') {
    next();
    return;
  }

  if (!environment.seoCrawling) {
    if (req.path === '/robots.txt') res.type('text/plain').send('User-agent: *\nDisallow: /\n');
    else res.status(404).end();
    return;
  }

  const host = requestHost(req);
  if (!host) {
    res.status(400).end();
    return;
  }
  const origin = requestOrigin(req, host);

  if (req.path === '/robots.txt') {
    const lines = ['User-agent: *', 'Allow: /', ...PRIVATE_PATHS.map((p) => `Disallow: ${p}`), '', `Sitemap: ${origin}/sitemap.xml`, ''];
    res.type('text/plain').send(lines.join('\n'));
    return;
  }

  const cached = sitemapCache.get(host);
  if (cached && cached.expires > Date.now()) {
    res.type('application/xml').send(cached.xml);
    return;
  }
  const storeDomain = (environment.templateDomain || host.replace(/:\d+$/, '')).trim();
  buildSitemap(origin, storeDomain)
    .then((xml) => {
      sitemapCache.set(host, { expires: Date.now() + SITEMAP_TTL_MS, xml });
      res.type('application/xml').send(xml);
    })
    .catch(next);
}
