import {AfterViewChecked, Component, OnInit, ViewContainerRef} from '@angular/core';
import {ToastrService} from 'ngx-toastr';
import {ThemePreloaderService} from '../../services/themePreloader.service';

@Component({
  standalone: false,
  template: `
    <router-outlet></router-outlet>
  `,
})
export class ChargeOrderComponent implements OnInit, AfterViewChecked {
  constructor(
    private toastr: ToastrService, vcr: ViewContainerRef,
    private preloaderService: ThemePreloaderService
  ) {
    // this.toastr.setRootViewContainerRef(vcr);
  }

  ngOnInit() {
    this.preloaderService.show();
  }

  ngAfterViewChecked(): void {
    // hide spinner once all loaders are completed
    if (this.preloaderService.displayed()) {
      this.preloaderService.hide();
    }
  }
}
