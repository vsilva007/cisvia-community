import {RouterModule, Routes} from '@angular/router';
import {NgModule} from '@angular/core';
import {RoleGuard} from '../../guards/role.guard';
import {ReportHomeComponent} from './report-home/report-home.component';
import {UploadDataComponent} from './upload-data/upload-data.component';
import {SummaryComponent} from './summary/summary.component';

const routes: Routes = [
  {
    path: '',
    component: ReportHomeComponent
  },
  {
    path: 'upload',
    component: UploadDataComponent,
    canActivate: [RoleGuard],
    data: {roles: ['administrator', 'reports-upload']}
  },
  {
    path: 'summary',
    component: SummaryComponent,
    canActivate: [RoleGuard],
    data: {roles: ['administrator', 'reports-home']}
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ReportRoutingModule {
}
