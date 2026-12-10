import {Injectable} from '@angular/core';

@Injectable()
export class ThemePreloaderService {

  private _selector = 'preloader';
  private _element: HTMLElement;

  constructor() {
    this._element = document.getElementById(this._selector);
  }

  public displayed(): boolean {
    return (this._element.style['display'] == 'block');
  }

  public show(): void {
    const message = this._element.querySelector('#loader-message');
    if (message) message.textContent = document.documentElement.lang === 'en' ? 'Preparing your workspace…' : 'Preparando tu espacio…';
    this._element.setAttribute('aria-busy', 'true');
    this._element.style['display'] = 'block';
  }

  public hide(delay: number = 0): void {
    setTimeout(() => {
      this._element.style['display'] = 'none';
      this._element.setAttribute('aria-busy', 'false');
    }, delay);
  }
}
