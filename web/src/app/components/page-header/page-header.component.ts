import {Component, EventEmitter, Input, OnInit, Output, ViewEncapsulation} from '@angular/core';
import {Location} from '@angular/common';
import {ActivatedRoute, Router, Params} from '@angular/router';

@Component({
  standalone: false,
  selector: 'page-header',
  templateUrl: 'page-header.component.html',
  styleUrls: ['page-header.component.scss'],
  encapsulation: ViewEncapsulation.None
})

export class PageHeaderComponent implements OnInit {

  @Input() public actionButtons: any[] = null;
  @Input() public title: string;
  @Input() public icon: string;
  @Output() onAction: EventEmitter<any> = new EventEmitter();
  @Output() event: EventEmitter<any> = new EventEmitter();

  titles: string[];
  returnToTrace = false;
  traceParams: Params = {};

  constructor(
    private location: Location,
    private route: ActivatedRoute,
    private router: Router,
  ) {
  }

  ngOnInit() {
    const returnTo = this.route.snapshot.queryParamMap.get('returnTo');
    if (returnTo && /^\/trace(?:\?|$)/.test(returnTo)) {
      this.returnToTrace = true;
      this.traceParams = this.router.parseUrl(returnTo).queryParams;
    }
    if (this.title.includes('->')) {
      this.titles = [];
      let index: number = this.title.indexOf('->');
      this.titles.push(this.title.substring(0, index));
      this.titles.push(this.title.substring(index + 2, this.title.length));
    }
  }

  sendAction(value: string) {
    this.onAction.emit({value: value});
  }

  buttonStyle(button: any): string {
    if (['remove', 'delete'].includes(button.action)) return 'btn-danger';
    if (['edit', 'bulk'].includes(button.action) || /\/(edit|bulk)(\/|$)/.test(button.route || '')) return 'btn-warning';
    if ((button.route && !button.goBack) || button.action === 'send') return 'btn-primary';
    return 'btn-default';
  }

  goBack() {
    this.location.back();
  }

  onMouseEnter() {
    this.event.emit('mouseEnter');
  }

  onMouseLeave() {
    this.event.emit('mouseLeave');
  }
}
