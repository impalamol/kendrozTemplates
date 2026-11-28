/**
 * Express Server — serves the Angular SSR (Server-Side Rendering) application.
 *
 * HOW SSR WORKS:
 * 1. The Angular CLI builds two outputs:
 *    - /browser  →  static assets (JS, CSS, images)
 *    - /server   →  this file (server.mjs) + the Angular server bundle
 * 2. When a user requests a page, Express:
 *    a. First tries to serve a static file from /browser
 *    b. If no static file matches, Angular renders the page on the server
 *       and sends back the fully-rendered HTML
 * 3. The browser then "hydrates" this HTML and Angular takes over interactivity
 *
 * TO RUN:  node dist/UserBase.NGSSR/server/server.mjs
 */
import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import { join } from 'node:path';
import { seoMiddleware } from './seo';

// Path to the pre-built browser assets (JS, CSS, images, etc.)
const browserDistFolder = join(import.meta.dirname, '../browser');

const app = express();
// allowedHosts guards against SSRF via a spoofed Host header. Without it, every
// request's Host header is rejected and Angular silently falls back to an
// unrendered client-side shell (no SSR, no guards run server-side). Add your
// real production domain(s) here (or set NG_ALLOWED_HOSTS) when deploying.
const angularApp = new AngularNodeAppEngine({ allowedHosts: ['localhost'] });

// robots.txt, per-store sitemap.xml and noindex headers for private pages.
app.use(seoMiddleware);

/**
 * Serve static files from /browser with aggressive caching.
 * - maxAge: '1y' — browsers will cache files for 1 year
 * - index: false — don't serve index.html for directory requests (Angular handles that)
 */
app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
  }),
);

/**
 * Handle all other requests by rendering the Angular application on the server.
 * This is where SSR happens — Angular generates HTML for the requested route.
 */
app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then((response) =>
      response ? writeResponseToNodeResponse(response, res) : next(),
    )
    .catch(next);
});

/**
 * Start the server if this module is the main entry point or running via PM2.
 * Default port is 4000 (can be overridden with the PORT environment variable).
 */
if (isMainModule(import.meta.url) || process.env['pm_id']) {
  const port = process.env['PORT'] || 4000;
  app.listen(port, (error) => {
    if (error) {
      throw error;
    }
  });
}

/**
 * Export the request handler for the Angular CLI dev-server
 * and for deployment to cloud platforms like Firebase Cloud Functions.
 */
export const reqHandler = createNodeRequestHandler(app);
