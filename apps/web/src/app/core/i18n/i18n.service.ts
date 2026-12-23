import { Injectable, computed, signal } from '@angular/core';
import { Language, TRANSLATIONS, TranslationDictionary } from './translations';

const STORAGE_KEY = 'rc_lang';

@Injectable({
  providedIn: 'root',
})
export class I18nService {
  private readonly currentLang = signal<Language>(this.getInitialLanguage());

  readonly language = this.currentLang.asReadonly();
  readonly dict = computed<TranslationDictionary>(() => TRANSLATIONS[this.currentLang()]);

  constructor() {
    this.syncDocumentLang(this.currentLang());
  }

  setLanguage(lang: Language): void {
    this.currentLang.set(lang);
    this.syncDocumentLang(lang);
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // Ignore storage errors (e.g. private browsing)
    }
  }

  private getInitialLanguage(): Language {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'fr' || saved === 'en') {
        return saved;
      }
    } catch {
      // Ignore storage errors
    }
    return 'fr';
  }

  private syncDocumentLang(lang: Language): void {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang;
    }
  }
}
