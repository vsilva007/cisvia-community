import {NgModule} from '@angular/core';
import {SharedModule} from '../../common/shared.module';
import {MatPaginatorModule} from '@angular/material/paginator';
import {MatSortModule} from '@angular/material/sort';
import {RoleRoutingModule} from './role.routing';
import {RoleService} from '../../services/role.service';
import {RoleComponent} from './role.component';
import {EditRoleComponent} from './edit-role/edit-role.component';
import {RoleListComponent} from './role-list/role-list.component';
import {AddRoleComponent} from './add-role/add-role.component';
import {PermissionService} from '../../services/permission.service';
import {ViewRoleComponent} from './view-role/view-role.component';

@NgModule({
  imports: [
    SharedModule,
    RoleRoutingModule,
    MatPaginatorModule,
    MatSortModule
  ],
  declarations: [
    RoleComponent,
    EditRoleComponent,
    AddRoleComponent,
    RoleListComponent,
    ViewRoleComponent,
  ],
  providers: [
    RoleService,
    PermissionService
  ]
})
export class RoleModule {
}
