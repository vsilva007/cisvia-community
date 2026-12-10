import {CommonModule} from '@angular/common';
import {Component, EventEmitter, Input, OnChanges, Output} from '@angular/core';

interface Driver { id: string; title: string; }
interface Assignment { id: string; resourceId: string; title: string; start: Date; end: Date; backgroundColor: string; }
interface CalendarButton { text: string; click(): void; }

@Component({
  selector: 'app-dispatch-calendar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './calendar.component.html',
  styleUrls: ['./calendar.component.css']
})
export class CalendarComponent implements OnChanges {
  @Input() day = new Date();
  @Input() resources: Driver[] = [];
  @Input() events: Assignment[] = [];
  @Input() buttons: Record<string, CalendarButton> = {};
  @Input() locale = 'es';
  @Output() selectEvent = new EventEmitter<Assignment>();
  @Output() selectSlot = new EventEmitter<{resource: Driver; dateStr: string}>();
  readonly slots = Array.from({length: 48}, (_, i) => i);
  readonly controls = ['customPrev', 'customNext', 'customToday', 'myCustomButton'];
  entries = new Map<string, Assignment[]>();

  ngOnChanges(): void {
    this.entries = new Map();
    const first = new Date(this.day);
    first.setHours(0, 0, 0, 0);
    const next = new Date(first);
    next.setDate(next.getDate() + 1);
    for (const item of this.events) {
      const start = new Date(item.start);
      if (start >= next || new Date(item.end) <= first) continue;
      const slot = start < first ? 0 : start.getHours() * 2 + Math.floor(start.getMinutes() / 30);
      const key = item.resourceId + '/' + slot;
      const entries = this.entries.get(key) || [];
      entries.push(item);
      this.entries.set(key, entries);
    }
  }

  label(slot: number): string {
    return String(Math.floor(slot / 2)).padStart(2, '0') + (slot % 2 ? ':30' : ':00');
  }

  choose(driver: Driver, slot: number): void {
    const date = new Date(this.day);
    date.setHours(Math.floor(slot / 2), slot % 2 * 30, 0, 0);
    this.selectSlot.emit({resource: driver, dateStr: date.toISOString()});
  }
}
