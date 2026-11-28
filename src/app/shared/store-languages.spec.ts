import { describe, expect, it } from 'vitest';
import { StoreLanguages, englishFirst, nativeLanguageName, parseLanguageCodes } from './store-languages';

describe('store-languages', () => {
  it('parses a DefaultLanguage list', () => {
    expect(parseLanguageCodes('en,hi')).toEqual(['en', 'hi']);
    expect(parseLanguageCodes(' GU ; hi-IN, gu')).toEqual(['gu', 'hi']);
    expect(parseLanguageCodes(null)).toEqual([]);
  });

  it('lists English first, the others in their order', () => {
    expect(englishFirst(['gu', 'en', 'kn'])).toEqual(['en', 'gu', 'kn']);
    expect(englishFirst(['gu', 'kn'])).toEqual(['gu', 'kn']);
  });

  it('names a language in its own script', () => {
    expect(nativeLanguageName('en')).toBe('English');
    expect(nativeLanguageName('gu')).toBe('ગુજરાતી');
    expect(nativeLanguageName('ta')).toBe('தமிழ்');
  });

  it('offers the store languages, English when it has none', () => {
    const store = new StoreLanguages();
    expect(store.codes()).toEqual(['en']);

    store.set('gu,en');
    expect(store.codes()).toEqual(['gu', 'en']);
    expect(store.resolve('en')).toBe('en');
    expect(store.resolve('mr')).toBe('gu');   // not offered: the store default
    expect(store.resolve(null)).toBe('gu');

    store.set('');
    expect(store.codes()).toEqual(['en']);
  });
});
