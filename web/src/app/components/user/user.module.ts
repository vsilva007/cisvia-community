import {NgModule} from '@angular/core';
import {SharedModule} from '../../common/shared.module';
import {MatPaginatorModule} from '@angular/material/paginator';
import {MatSortModule} from '@angular/material/sort';
import {EditUserComponent} from './edit-user/edit-user.component';
import {AddUserComponent} from './add-user/add-user.component';
import {UserListComponent} from './user-list/user-list.component';
import {UserComponent} from './user.component';
import {UserRoutingModule} from './user.routing';
import {UserService} from '../../services/user.service';
import {ViewUserComponent} from './view-user/view-user.component';
import {RoleService} from '../../services/role.service';
import {BaseService} from '../../services/base.service';
import {GenerateTokenComponent} from '../../dialog/generate-token/generate-token.component';

@NgModule({
  imports: [
    SharedModule,
    UserRoutingModule,
    MatPaginatorModule,
    MatSortModule,
  ],
  declarations: [
    UserComponent,
    EditUserComponent,
    AddUserComponent,
    UserListComponent,
    ViewUserComponent,
    GenerateTokenComponent
  ],
  providers: [
    UserService,
    RoleService,
    BaseService
  ],
})
export class UserModule {
}
