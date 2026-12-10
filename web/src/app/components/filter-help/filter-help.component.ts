import {Component, Input, TemplateRef, inject} from '@angular/core';
import {CommonModule} from '@angular/common';
import {TranslateModule, TranslateService} from '@ngx-translate/core';
import {MatDialog, MatDialogModule} from '@angular/material/dialog';

@Component({
  selector: 'app-filter-help', standalone: true,
  imports: [CommonModule, TranslateModule, MatDialogModule],
  styles: [':host { display: inline-flex; align-items: center; }'],
  template: `
    <button type="button" class="filter-help-trigger" (click)="openHelp($event, help)" [attr.aria-label]="'FILTER_HELP_TITLE' | translate">?</button>
    <ng-template #help>
      <div class="filter-help-content" (click)="$event.stopPropagation()">
        <h3>{{'FILTER_HELP_TITLE' | translate}}</h3>
        <p>{{'FILTER_HELP_TEXT' | translate}}</p>
        <p><kbd>Enter</kbd> {{'FILTER_HELP_APPLY' | translate}} · <kbd>Esc</kbd> {{'FILTER_HELP_CLEAR' | translate}}</p>
        <ng-container *ngIf="mode !== 'basic'">
          <h4>{{'FILTER_HELP_COMBINE_TITLE' | translate}}</h4>
          <p>{{'FILTER_HELP_COMBINE' | translate}}</p><code>Madrid + gasóleo</code>
        </ng-container>
        <ng-container *ngIf="mode === 'date' || mode === 'datetime'">
          <h4>{{'FILTER_HELP_DATE_TITLE' | translate}}</h4>
          <p>{{'FILTER_HELP_DATE_FORMAT' | translate}}</p>
          <dl>
            <dt>&gt;01/09/2026</dt><dd>{{'FILTER_HELP_AFTER' | translate}}</dd>
            <dt>&lt;30/09/2026</dt><dd>{{'FILTER_HELP_BEFORE' | translate}}</dd>
            <dt>!15/09/2026</dt><dd>{{'FILTER_HELP_EXCLUDE' | translate}}</dd>
          </dl>
        </ng-container>
        <p *ngIf="mode === 'datetime'">{{'FILTER_HELP_TIME' | translate}}</p>
      </div>
      <mat-dialog-actions align="end"><button type="button" class="btn btn-primary" mat-dialog-close>{{'CLOSE' | translate}}</button></mat-dialog-actions>
    </ng-template>`
})
export class FilterHelpComponent {
  @Input() mode: 'basic' | 'multi' | 'date' | 'datetime' = 'basic';
  private dialog = inject(MatDialog);
  private translate = inject(TranslateService);

  openHelp(event: MouseEvent, template: TemplateRef<unknown>) {
    event.stopPropagation();
    this.dialog.open(template, {
      width: '420px', maxWidth: 'calc(100vw - 24px)',
      ariaLabel: this.translate.instant('FILTER_HELP_TITLE'),
      autoFocus: 'dialog', panelClass: 'filter-help-dialog'
    });
  }
}
