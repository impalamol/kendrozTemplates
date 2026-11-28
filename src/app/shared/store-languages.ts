import { Injectable, signal } from '@angular/core';
import { Observable, catchError, of } from 'rxjs';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';

/** The source language: the original text, and the UI text used when a language has no i18n file. */
export const SOURCE_LANGUAGE = 'en';

/** The codes of a DefaultLanguage value ("en,hi", " GU ; hi-IN"): lower case, without duplicates, in order. */
export function parseLanguageCodes(raw: string | null | undefined): string[] {
  const codes = (raw ?? '')
    .split(/[,;| ]+/)
    .map((c) => c.trim().split(/[-_]/)[0].toLowerCase())
    .filter((c) => c);
  return [...new Set(codes)];
}

/** The codes in menu order: English first, then the others in their order (the store's default is not changed). */
export function englishFirst(codes: string[]): string[] {
  return codes.includes(SOURCE_LANGUAGE) ? [SOURCE_LANGUAGE, ...codes.filter((c) => c !== SOURCE_LANGUAGE)] : codes;
}

/**
 * A language's name in its own script ("hi" -> "हिन्दी", "gu" -> "ગુજરાતી", "en" -> "English"), from the
 * browser / Node ICU data - no list per language here. The code itself when the name is unknown.
 */
export function nativeLanguageName(code: string): string {
  try {
    const name = new Intl.DisplayNames([code], { type: 'language' }).of(code);
    if (name && name.toLowerCase() !== code.toLowerCase()) {
      return name.charAt(0).toLocaleUpperCase(code) + name.slice(1);
    }
  } catch {
    // Not a language code Intl knows.
  }
  return code;
}

/**
 * The languages of the store the site is opened on: the codes of its VendorConfiguration.DefaultLanguage (set by
 * VariantConfigService from GetByDomain), the first being the store's default. No configuration or no languages:
 * English only. Separate from VariantConfigService (which needs HttpClient) so the HTTP interceptor can use it.
 */
@Injectable({ providedIn: 'root' })
export class StoreLanguages {
  /** The store's language codes, in order; never empty. */
  readonly codes = signal<string[]>([SOURCE_LANGUAGE]);

  set(defaultLanguage: string | null | undefined): void {
    const codes = parseLanguageCodes(defaultLanguage);
    this.codes.set(codes.length ? codes : [SOURCE_LANGUAGE]);
  }

  /** The store's default language: the first of its languages. */
  get defaultCode(): string {
    return this.codes()[0];
  }

  /** The language to show: the visitor's saved choice when the store offers it, else the store's default. */
  resolve(saved: string | null | undefined): string {
    const code = parseLanguageCodes(saved)[0];
    return code && this.codes().includes(code) ? code : this.defaultCode;
  }
}

/**
 * The i18n file loader, falling back to English for a language without a file (public/i18n has en, hi and mr): a
 * store in Gujarati shows its translated content with the English UI text instead of untranslated keys.
 */
export class FallbackTranslateLoader extends TranslateHttpLoader {
  override getTranslation(lang: string): Observable<any> {
    return super.getTranslation(lang).pipe(
      catchError(() => (lang === SOURCE_LANGUAGE ? of({}) : super.getTranslation(SOURCE_LANGUAGE).pipe(catchError(() => of({}))))),
    );
  }
}
