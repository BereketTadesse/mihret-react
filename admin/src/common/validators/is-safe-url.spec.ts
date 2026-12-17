import { isSafeUrl } from './is-safe-url';

describe('isSafeUrl', () => {
  it.each(['https://mihret.com/a.png', 'http://localhost:3000/uploads/x.png', '/logo/Client Name.png', '/Movies%20&%20Docs/1.png'])(
    'accepts %s',
    (url) => expect(isSafeUrl(url)).toBe(true),
  );

  it.each(['javascript:alert(1)', 'data:image/png;base64,AAA', 'ftp://x.com/a', '//evil.com/a.png', 'not a url', 'vbscript:x'])(
    'rejects %s',
    (url) => expect(isSafeUrl(url)).toBe(false),
  );

  it('accepts empty unless allowEmpty is false', () => {
    expect(isSafeUrl('')).toBe(true);
    expect(isSafeUrl('', { allowEmpty: false })).toBe(false);
  });

  it('rejects site paths when allowRelative is false (social links)', () => {
    expect(isSafeUrl('/logo.png', { allowRelative: false })).toBe(false);
    expect(isSafeUrl('https://t.me/mihret', { allowRelative: false })).toBe(true);
  });

  it('rejects non-strings', () => {
    expect(isSafeUrl(42)).toBe(false);
    expect(isSafeUrl(null)).toBe(false);
  });
});
