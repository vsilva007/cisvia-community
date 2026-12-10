import {Directive, ElementRef, HostListener} from '@angular/core';

@Directive({
  standalone: false,
  selector: 'td'
})
export class TableCellTooltipDirective {
  private generated = false;

  constructor(private element: ElementRef<HTMLTableCellElement>) {}

  @HostListener('mouseenter')
  @HostListener('focusin')
  updateTooltip(): void {
    const cell = this.element.nativeElement;
    const candidates = [cell, ...Array.from(cell.querySelectorAll<HTMLElement>('*'))];
    const clipped = candidates.some(item => {
      if (item.closest('.mat-mdc-tooltip-trigger') || item.querySelector('.mat-mdc-tooltip-trigger')) return false;
      const style = getComputedStyle(item);
      const ellipsis = style.textOverflow === 'ellipsis' || style.webkitLineClamp !== 'none';
      return ellipsis && (item.scrollWidth > item.clientWidth + 1 || item.scrollHeight > item.clientHeight + 1);
    });
    if (clipped && !cell.hasAttribute('title')) {
      cell.title = (cell.innerText || cell.textContent || '').replace(/\s+/g, ' ').trim();
      this.generated = true;
    } else if (!clipped && this.generated) {
      cell.removeAttribute('title');
      this.generated = false;
    }
  }
}
