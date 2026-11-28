/**
 * A banner's buttons, read from its ButtonText column - a JSON array written by the admin's button editor:
 *
 *   [{ "name": "Buy Now", "navigateUrl": "product/smartwatch-sku-009" }, { "name": "View", "navigateUrl": "product/category/phone-batteries" }]
 *
 * Older records hold plain text ("Shop Now"): that is one button. A button without a URL opens `fallbackLink`.
 */
export interface BannerButton {
  text: string;
  link: string;
  /** http(s) links open as a plain href in a new tab; everything else is a router path. */
  external: boolean;
  /** The text is an i18n key (the default buttons), not the banner's own text. */
  translate: boolean;
}

/** A router path ("product/x" -> "/product/x"), or the http(s) URL unchanged. */
export function normalizeBannerLink(url: string | null | undefined): string {
  const link = (url ?? '').trim();
  if (!link || /^https?:\/\//i.test(link)) return link;
  return link.startsWith('/') ? link : '/' + link;
}

export function parseBannerButtons(raw: string | null | undefined, fallbackLink: string): BannerButton[] {
  const text = (raw ?? '').trim();
  if (!text) return [];

  let rows: { name?: unknown; navigateUrl?: unknown }[] = [{ name: text }];
  if (text.startsWith('[')) {
    try {
      const list = JSON.parse(text);
      if (Array.isArray(list)) rows = list.filter((r) => r && typeof r === 'object');
    } catch {
      /* not JSON: plain text */
    }
  }

  return rows
    .map((r) => ({ name: String(r.name ?? '').trim(), url: normalizeBannerLink(String(r.navigateUrl ?? '')) }))
    .filter((r) => r.name)
    .map((r) => {
      const link = r.url || fallbackLink;
      return { text: r.name, link, external: /^https?:\/\//i.test(link), translate: false };
    });
}
