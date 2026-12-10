import {Component, EventEmitter, Input, OnChanges, Output} from '@angular/core';

@Component({
  selector: 'app-password-strength',
  standalone: false,
  template: `<mat-progress-bar mode="determinate" [value]="strength" [attr.aria-label]="'PASSWORD_STRENGTH' | translate"></mat-progress-bar>`
})
export class PasswordStrengthComponent implements OnChanges {
  @Input() password = '';
  @Output() onStrengthChanged = new EventEmitter<number>();
  strength = 0;

  ngOnChanges(): void {
    const password = this.password || '';
    const rules = [password.length >= 8, /[a-z]/.test(password), /[A-Z]/.test(password), /\d/.test(password), /[^a-zA-Z0-9]/.test(password)];
    this.strength = rules.filter(Boolean).length * 20;
    this.onStrengthChanged.emit(this.strength);
  }
}

@Component({
  selector: 'app-password-strength-info',
  standalone: false,
  template: '<small aria-live="polite">{{passwordComponent?.strength || 0}}% · {{"PASSWORD_REQUIREMENTS" | translate}}</small>'
})
export class PasswordStrengthInfoComponent {
  @Input() passwordComponent: PasswordStrengthComponent;
}
