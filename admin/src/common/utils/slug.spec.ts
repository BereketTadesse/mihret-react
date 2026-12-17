import { SLUG_PATTERN, slugify } from './slug';

describe('slugify', () => {
  it('lowercases, removes accents and joins words with dashes', () => {
    expect(slugify('Music Videos & Ads!')).toBe('music-videos-ads');
    expect(slugify('  Café Crème  ')).toBe('cafe-creme');
  });

  it('returns empty for text with no latin letters or digits', () => {
    expect(slugify('ሰላም')).toBe('');
  });

  it('produces values that match SLUG_PATTERN', () => {
    expect(SLUG_PATTERN.test(slugify('TV Shows & Commercials'))).toBe(true);
    expect(SLUG_PATTERN.test('Bad Slug')).toBe(false);
    expect(SLUG_PATTERN.test('double--dash')).toBe(false);
  });
});
