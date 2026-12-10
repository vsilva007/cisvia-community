import {DOCUMENT} from '@angular/common';
import {Injectable, RendererFactory2, inject} from '@angular/core';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {MatDialog} from '@angular/material/dialog';
import {Observable} from 'rxjs';
import {TranslateService} from '@ngx-translate/core';
import {take} from 'rxjs/operators';

@Injectable({providedIn: 'root'})
export class DialogChromeService {
  private document = inject(DOCUMENT);
  private renderer = inject(RendererFactory2).createRenderer(null, null);
  private translate = inject(TranslateService);

  constructor() {
    inject(MatDialog).afterOpened.pipe(takeUntilDestroyed()).subscribe(ref => {
      ref.afterOpened().pipe(take(1)).subscribe(() => this.addClose(ref, '.mat-mdc-dialog-surface'));
    });
  }

  addClose(ref: {id: string; close(): void; afterClosed(): Observable<unknown>}, selector?: string) {
    const container = this.document.getElementById(ref.id);
    const surface = selector ? container?.querySelector(selector) : container;
    if (!surface || surface.querySelector('.dialog-close-bar')) return;
    const bar = this.renderer.createElement('div');
    const button = this.renderer.createElement('button');
    this.renderer.addClass(bar, 'dialog-close-bar');
    this.renderer.addClass(button, 'dialog-close-button');
    this.renderer.setAttribute(button, 'type', 'button');
    const icon = this.renderer.createElement('span');
    this.renderer.setAttribute(icon, 'aria-hidden', 'true');
    this.renderer.appendChild(icon, this.renderer.createText('×'));
    this.renderer.appendChild(button, icon);
    this.renderer.appendChild(bar, button);
    this.renderer.insertBefore(surface, bar, surface.firstChild);
    const unlisten = this.renderer.listen(button, 'click', () => ref.close());
    const translation = this.translate.stream('CLOSE').subscribe(label => {
      this.renderer.setAttribute(button, 'aria-label', label);
      this.renderer.setAttribute(button, 'title', label);
    });
    ref.afterClosed().pipe(take(1)).subscribe(() => {
      translation.unsubscribe();
      unlisten();
    });
  }
}
