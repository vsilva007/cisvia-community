import {Injectable, OnDestroy} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {finalize} from 'rxjs/operators';
import {timer} from 'rxjs';
import {environment} from '../../environments/environment';

@Injectable({providedIn: 'root'})
export class DemoAccessService implements OnDestroy {
  usage: any = null;
  private pending = false;
  private refreshQueued = false;
  private poll = timer(30000, 30000).subscribe(() => { if (this.active) this.refresh(); });
  constructor(private http: HttpClient) {}
  get active(): boolean {
    try { return JSON.parse(localStorage.getItem('currentUser') || '{}').user?.role?.type === 'DEMO'; }
    catch { return false; }
  }
  canEdit(id: string): boolean {
    return !this.active || !!this.usage && ['order','charge_order','planning','planning_task','planning_task_incidence'].some(key => this.usage[key]?.includes(id));
  }
  refresh() {
    if (!this.active) { this.usage = null; this.refreshQueued = false; return; }
    if (this.pending) { this.refreshQueued = true; return; }
    this.pending = true;
    this.http.get(environment.basePath + 'demo/usage', {withCredentials: true}).pipe(finalize(() => {
      this.pending = false;
      if (this.refreshQueued) { this.refreshQueued = false; this.refresh(); }
    })).subscribe({
      next: data => this.usage = this.active ? data : null,
      error: () => this.usage = null
    });
  }
  ngOnDestroy() { this.poll.unsubscribe(); }
}
