import {Injectable, signal} from '@angular/core';

@Injectable({providedIn: 'root'})
export class ThemeService {
  readonly dark = signal(document.documentElement.dataset.theme === 'dark');

  toggle(): void {
    this.dark.update(value => !value);
    const theme = this.dark() ? 'dark' : 'light';
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem('cisvia-theme', theme); } catch { return; }
  }
}
