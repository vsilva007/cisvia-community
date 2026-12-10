import {Component, OnInit, OnDestroy} from '@angular/core';
import {CommonModule} from '@angular/common';
import {FormsModule} from '@angular/forms';
import {MatDialogModule} from '@angular/material/dialog';
import {TranslateModule} from '@ngx-translate/core';
import {HttpClientService} from '../../../services/httpclient.service';

interface DemoToken { id: string; name: string; issuedAt: number; expiresAt: number; token: string; }
@Component({
  selector: 'app-demo-tokens', standalone: true,
  imports: [CommonModule, FormsModule, MatDialogModule, TranslateModule],
  templateUrl: './demo-tokens.component.html', styleUrls: ['./demo-tokens.component.css']
})
export class DemoTokensComponent implements OnInit, OnDestroy {
  items: DemoToken[] = [];
  total = 0;
  offset = 0;
  readonly limit = 20;
  name = '';
  duration = 24;
  unit = 'hours';
  editing: string | null = null;
  deleting: string | null = null;
  selected = '';
  loading = false;
  saving = false;
  copied = false;
  copyFailed = false;
  private timer: ReturnType<typeof setInterval>;
  private destroyed = false;
  constructor(private http: HttpClientService) {}
  ngOnInit() { this.load(); this.timer = setInterval(() => this.load(), 30000); }
  ngOnDestroy() { this.destroyed = true; clearInterval(this.timer); }
  load() {
    if (this.loading || this.destroyed) return;
    this.loading = true;
    this.http.get(`admin/demo-tokens?offset=${this.offset}&limit=${this.limit}`).subscribe({
      next: result => {
        this.items = result.items; this.total = result.total; this.loading = false;
        if (this.offset >= this.total && this.offset > 0) { this.offset = Math.max(0, this.offset - this.limit); this.load(); }
      }, error: () => this.loading = false
    });
  }
  page(delta: number) { this.offset = Math.max(0, this.offset + delta * this.limit); this.load(); }
  reset() { this.editing = null; this.name = ''; this.duration = 24; this.unit = 'hours'; }
  edit(item: DemoToken) { this.editing = item.id; this.name = item.name; this.duration = 24; this.unit = 'hours'; this.selected = ''; }
  save() {
    if (this.saving || !this.name.trim() || !Number.isSafeInteger(this.duration) || this.duration <= 0) return;
    this.saving = true;
    const body = {name: this.name.trim(), duration: this.duration, unit: this.unit};
    const request = this.editing ? this.http.put(`admin/demo-tokens/${this.editing}`, body) : this.http.post('admin/demo-tokens', body);
    request.subscribe({next: item => { this.selected = item.token; this.copied = false; this.copyFailed = false; this.saving = false; this.reset(); this.offset = 0; this.load(); }, error: () => this.saving = false});
  }
  remove(item: DemoToken) {
    if (this.saving) return;
    this.saving = true;
    this.http.delete('admin/demo-tokens', item.id).subscribe({next: () => { this.saving = false; this.deleting = null; this.selected = ''; if (this.editing === item.id) this.reset(); this.load(); }, error: () => this.saving = false});
  }
  async copy(token: string) {
    this.selected = token; this.copied = false; this.copyFailed = false;
    try { await navigator.clipboard.writeText(token); this.copied = true; }
    catch { this.copyFailed = true; }
  }
}
