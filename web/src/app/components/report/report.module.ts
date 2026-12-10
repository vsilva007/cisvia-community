import {NgModule} from '@angular/core';
import {SharedModule} from '../../common/shared.module';
import {MatPaginatorModule} from '@angular/material/paginator';
import {MatSortModule} from '@angular/material/sort';
import {ReportHomeComponent} from './report-home/report-home.component';
import {UploadDataComponent} from './upload-data/upload-data.component';
import {ReportRoutingModule} from './report.routing';
import {UploadService} from '../../services/upload.service';
import {DataService} from '../../services/data.service';
import {LockService} from '../../services/lock.service';
import {SummaryComponent} from './summary/summary.component';
import {StatusService} from '../../services/status.service';

@NgModule({
  imports: [
    SharedModule,
    ReportRoutingModule,
    MatPaginatorModule,
    MatSortModule
  ],
  declarations: [
    ReportHomeComponent,
    UploadDataComponent,
    SummaryComponent
  ],
  providers: [
    UploadService,
    DataService,
    LockService,
    StatusService
  ]
})
export class ReportModule {
}
