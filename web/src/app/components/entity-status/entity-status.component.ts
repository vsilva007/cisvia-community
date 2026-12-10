import {Component, Input} from '@angular/core';
import {CommonModule} from '@angular/common';
import {TranslateModule} from '@ngx-translate/core';
import {Status} from '../../model/status.model';
import {StatusEntity, statusAppearance, statusTranslationKey} from '../../common/entity-status';

@Component({selector: 'app-status-badge', standalone: true, imports: [TranslateModule], template: `
  <span class="entity-status-badge" [attr.data-tone]="appearance.tone"><i [class]="appearance.icon" aria-hidden="true"></i> {{(translationKey || label) | translate}}</span>`})
export class StatusBadgeComponent {
  @Input() entity: StatusEntity = 'order';
  @Input() status: number;
  @Input() label = '';
  get translationKey() { return statusTranslationKey(this.entity, this.status); }
  get appearance() { return statusAppearance(this.entity, this.status); }
}

@Component({selector: 'app-status-summary', standalone: true, imports: [CommonModule, TranslateModule], template: `
  <section class="order-summary" [attr.aria-label]="'FILTERED_RECORDS' | translate">
    <div class="order-summary-item" data-tone="neutral"><i class="fas fa-clipboard-list" aria-hidden="true"></i><div><strong>{{items.length}}</strong><span>{{'FILTERED_RECORDS' | translate}}</span></div></div>
    <div class="order-summary-item" *ngFor="let entry of summary; trackBy: trackStatus" [attr.data-tone]="entry.tone"><i [class]="entry.icon" aria-hidden="true"></i><div><strong>{{entry.count}}</strong><span>{{(entry.key || entry.name) | translate}}</span></div></div>
  </section>`})
export class StatusSummaryComponent {
  @Input() entity: StatusEntity = 'order';
  @Input() items: {status: number}[] = [];
  @Input() statuses: Status[] = [];
  trackStatus(_index: number, status: {id: number}) { return status.id; }
  get summary() {
    const counts = new Map<number, number>();
    for (const item of this.items) counts.set(item.status, (counts.get(item.status) || 0) + 1);
    return (this.statuses || []).map(status => ({...status, key: statusTranslationKey(this.entity, status.id), ...statusAppearance(this.entity, status.id), count: counts.get(status.id) || 0}));
  }
}
