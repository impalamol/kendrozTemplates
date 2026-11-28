// What gets shared, and the share URL each network expects. Kept free of Angular so it is easy to test.

export interface ShareData {
  /** Absolute link to the product page. */
  url: string;
  /** Product name. */
  title: string;
  /** One line to go with the link, e.g. "Check out Samsung Galaxy S25 on NIRAN - Rs 74,999". */
  text: string;
  /** Absolute picture URL (Pinterest needs one). */
  image?: string;
}

export interface ShareTarget {
  key: string;
  label: string;
  icon: string;
  href: string;
}

const enc = encodeURIComponent;

export function shareTargets(data: ShareData): ShareTarget[] {
  const { url, title, text, image } = data;
  const targets: ShareTarget[] = [
    { key: 'whatsapp', label: 'WhatsApp', icon: 'ri-whatsapp-fill', href: `https://wa.me/?text=${enc(`${text}\n${url}`)}` },
    { key: 'facebook', label: 'Facebook', icon: 'ri-facebook-circle-fill', href: `https://www.facebook.com/sharer/sharer.php?u=${enc(url)}` },
    { key: 'x', label: 'X', icon: 'ri-twitter-x-fill', href: `https://twitter.com/intent/tweet?text=${enc(text)}&url=${enc(url)}` },
    { key: 'telegram', label: 'Telegram', icon: 'ri-telegram-2-fill', href: `https://t.me/share/url?url=${enc(url)}&text=${enc(text)}` },
  ];
  if (image) {
    targets.push({
      key: 'pinterest', label: 'Pinterest', icon: 'ri-pinterest-fill',
      href: `https://pinterest.com/pin/create/button/?url=${enc(url)}&media=${enc(image)}&description=${enc(text)}`,
    });
  }
  targets.push({ key: 'email', label: 'Email', icon: 'ri-mail-line', href: `mailto:?subject=${enc(title)}&body=${enc(`${text}\n\n${url}`)}` });
  return targets;
}

/** "Check out <name> on <site> - Rs 1,234" (price only when there is one). */
export function shareText(name: string, site: string, price?: number | null): string {
  const priced = price ? ` - ₹${price.toLocaleString('en-IN', { maximumFractionDigits: 2 })}` : '';
  return `Check out ${name} on ${site}${priced}`;
}

/**
 * Product.specifications is rich-text HTML; link previews want a short plain sentence.
 * Works on the server too (no DOM): strips tags, decodes the common entities, cuts at a word.
 */
export function plainTextSummary(html: string | null | undefined, max = 160): string {
  const text = String(html || '')
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(' ');
  return (lastSpace > max / 2 ? cut.slice(0, lastSpace) : cut).replace(/[\s,.;:-]+$/, '') + '…';
}

/** Product.image entries can hold spaces ("Samsung Galaxy S25_front.jpg"); link previews and share URLs need them encoded. */
export function absoluteMediaUrl(src: string): string {
  return src.replace(/ /g, '%20');
}
