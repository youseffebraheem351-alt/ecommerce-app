import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';

export type ThemeMode = 'light' | 'dark';

/**
 * Holds the shop's colour theme and keeps the document in sync with it.
 * The chosen mode is stored so it survives a reload, and the inline script in
 * index.html applies it before the app paints so a dark-mode visit never flashes white.
 */
@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private readonly storageKey = 'freshcart-theme';
  private readonly doc = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);

  private readonly mode = signal<ThemeMode>('light');
  readonly theme = this.mode.asReadonly();
  readonly isDark = computed(() => this.mode() === 'dark');

  constructor() {
    const initial = this.readInitialMode();
    this.mode.set(initial);
    this.apply(initial);
  }

  toggle(): void {
    this.set(this.mode() === 'dark' ? 'light' : 'dark');
  }

  set(mode: ThemeMode): void {
    this.mode.set(mode);
    this.apply(mode);

    if (isPlatformBrowser(this.platformId)) {
      try {
        localStorage.setItem(this.storageKey, mode);
      } catch {
        /* storage unavailable: the theme still applies for this visit */
      }
    }
  }

  private readInitialMode(): ThemeMode {
    const current = this.doc.documentElement?.getAttribute('data-theme');
    if (current === 'dark' || current === 'light') {
      return current;
    }

    if (isPlatformBrowser(this.platformId)) {
      try {
        const saved = localStorage.getItem(this.storageKey);
        if (saved === 'dark' || saved === 'light') {
          return saved;
        }
      } catch {
        /* storage unavailable */
      }
    }

    return 'light';
  }

  private apply(mode: ThemeMode): void {
    const root = this.doc.documentElement;
    if (!root) return;

    root.setAttribute('data-theme', mode);
    root.classList.toggle('dark', mode === 'dark');
  }
}
