export const environment = {
  production: false,
  // apiBaseUrl: 'https://localhost:5001/',
  // apiBaseUrl: 'https://localhost:44351/',
  // apiBaseUrl: 'https://posmnwapi.wazl.in/',
  apiBaseUrl: 'https://api.kendroz.wazl.in/',
  // The site's look comes from the web template of the store whose Domain matches the host the site is opened on.
  // Set a store's Domain here (e.g. 'mobile') to use its template while testing on localhost; leave empty in production.
  // templateDomain: '',
  templateDomain: 'mobile.wazl.in',
  // Search-engine crawling: true = pages may be indexed (robots.txt, sitemap.xml, meta robots 'index, follow');
  // false = robots.txt disallows everything and every page is sent with 'noindex, nofollow' (use for test / staging hosts).
  seoCrawling: false,
};
