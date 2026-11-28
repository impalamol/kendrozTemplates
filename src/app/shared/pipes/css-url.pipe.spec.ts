// @vitest-environment jsdom
// Checks CSS the way a browser parses it: happy-dom (the default here) rejects a quoted url() with brackets in it,
// which browsers and jsdom accept.
import { CssUrlPipe } from './css-url.pipe';

describe('CssUrlPipe', () => {
  const pipe = new CssUrlPipe();

  it('quotes the address, so a file name with brackets stays a valid css url()', () => {
    // the browser keeps %20 for spaces but leaves the brackets as they are
    const url = 'https://asset.wazl.in/diw/files/Flat%20Drip%20Pipe%20Pepsi%20Joiner%20(2).png';

    expect(pipe.transform(url)).toBe(`url("${url}")`);
  });

  it('escapes a double quote and a backslash, which would end the quoted string early', () => {
    expect(pipe.transform('https://x.test/a"b.png')).toBe(String.raw`url("https://x.test/a\"b.png")`);
    expect(pipe.transform(String.raw`https://x.test/a\b.png`)).toBe(String.raw`url("https://x.test/a\\b.png")`);
  });

  it('drops line breaks, which are not allowed inside a quoted css string', () => {
    expect(pipe.transform('https://x.test/a\n.png')).toBe('url("https://x.test/a.png")');
  });

  it('gives an empty value (no background) when there is no address yet', () => {
    expect(pipe.transform('')).toBe('');
    expect(pipe.transform(null)).toBe('');
    expect(pipe.transform(undefined)).toBe('');
  });

  it('is accepted by the browser for a name with brackets (an unquoted one is dropped)', () => {
    const url = 'https://asset.wazl.in/diw/files/Joiner%20(2).png';
    const quoted = document.createElement('div');
    const unquoted = document.createElement('div');

    quoted.style.backgroundImage = pipe.transform(url);
    unquoted.style.backgroundImage = `url(${url})`;

    expect(quoted.style.backgroundImage).not.toBe('');
    expect(unquoted.style.backgroundImage).toBe('');
  });
});
