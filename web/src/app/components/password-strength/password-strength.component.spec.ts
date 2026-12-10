import {TestBed} from '@angular/core/testing';
import {MatProgressBarModule} from '@angular/material/progress-bar';
import {TranslateModule} from '@ngx-translate/core';
import {PasswordStrengthComponent} from './password-strength.component';

describe('Password strength', () => {
  it('updates the progress indicator and validity score as the password changes', () => {
    TestBed.configureTestingModule({declarations: [PasswordStrengthComponent], imports: [MatProgressBarModule, TranslateModule.forRoot()]});
    const fixture = TestBed.createComponent(PasswordStrengthComponent);
    const scores: number[] = [];
    fixture.componentInstance.onStrengthChanged.subscribe(score => scores.push(score));
    for (const password of ['', 'abcdefgh', 'Abcdefg1', 'Abcdef1!']) {
      fixture.componentRef.setInput('password', password);
      fixture.detectChanges();
    }
    expect(scores).toEqual([0, 40, 80, 100]);
    expect(fixture.nativeElement.querySelector('mat-progress-bar').getAttribute('aria-valuenow')).toBe('100');
  });
});
