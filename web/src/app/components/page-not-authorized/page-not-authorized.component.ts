import {AfterViewChecked, Component, OnInit} from '@angular/core';
// import {SlimLoadingBarService} from "ng2-slim-loading-bar";
import {ThemePreloaderService} from '../../services/themePreloader.service';
import {Location} from '@angular/common';

@Component({
  standalone: false,
  selector: 'app-page-not-authorized',
  templateUrl: './page-not-authorized.component.html',
  styleUrls: ['./page-not-authorized.component.css']
})
export class PageNotAuthorizedComponent implements OnInit, AfterViewChecked {

  constructor(
    private location: Location,
    // private slimLoader: SlimLoadingBarService,
    private preloaderService: ThemePreloaderService
  ) {
  }

  ngOnInit() {
    // this.slimLoader.complete();
    this.preloaderService.show();
  }

  ngAfterViewChecked(): void {
    // hide spinner once all loaders are completed
    if (this.preloaderService.displayed()) {
      this.preloaderService.hide();
    }
  }

  back() {
    this.location.back();
  }

}
