import {Component} from '@angular/core';
import {CommonModule} from '@angular/common';
import {FormsModule} from '@angular/forms';
import {MatDialogModule, MatDialogRef} from '@angular/material/dialog';
import {TranslateModule} from '@ngx-translate/core';
import {LoginService} from '../../services/login.service';

@Component({
  selector: 'app-demo-token-login',
  standalone: true,
  imports: [CommonModule, FormsModule, MatDialogModule, TranslateModule],
  template: `
    <h2 mat-dialog-title>{{'DEMO_TOKEN_ACCESS' | translate}}</h2>
    <form (ngSubmit)="submit()">
      <mat-dialog-content>
        <p>{{'DEMO_TOKEN_ACCESS_HELP' | translate}}</p>
        <label for="demo-access-token">{{'DEMO_TOKEN' | translate}}</label>
        <textarea id="demo-access-token" name="token" [(ngModel)]="token" required rows="4"
          class="form-control" autocomplete="off" spellcheck="false" [disabled]="loading"></textarea>
        <p *ngIf="error" role="alert" class="text-danger">{{error | translate}}</p>
      </mat-dialog-content>
      <mat-dialog-actions align="end">
        <button type="button" class="btn btn-default" [disabled]="loading" (click)="dialog.close()">{{'CANCEL' | translate}}</button>
        <button type="submit" class="btn btn-primary" [disabled]="loading || !token.trim()">{{(loading ? 'DEMO_ENTERING' : 'DEMO_ENTER') | translate}}</button>
      </mat-dialog-actions>
    </form>`,
  styles: [`textarea {width:100%;resize:vertical;overflow-wrap:anywhere} label {display:block} mat-dialog-actions {gap:12px} .text-danger {margin-top:12px}`]
})
export class DemoTokenLoginComponent {
  token = '';
  loading = false;
  error = '';
  constructor(public dialog: MatDialogRef<DemoTokenLoginComponent>, private login: LoginService) {}
  submit() {
    if (this.loading || !this.token.trim()) return;
    this.loading = true;
    this.error = '';
    this.dialog.disableClose = true;
    this.login.demoLogin(this.token.trim()).subscribe({
      next: session => this.dialog.close(session),
      error: error => {
        this.loading = false;
        this.dialog.disableClose = false;
        this.error = error?.message === 'DEMO_DISABLED' ? 'DEMO_DISABLED' : 'DEMO_TOKEN_LOGIN_FAILED';
      }
    });
  }
}
