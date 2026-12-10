import {DemoTokensComponent} from '../demo-tokens/demo-tokens.component';
import {Component, OnInit, ViewChild} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {SelectionModel} from '@angular/cdk/collections';
import {MatDialog, MatDialogConfig} from '@angular/material/dialog';
import {MatPaginator} from '@angular/material/paginator';
import {MatSort} from '@angular/material/sort';
import {MatTableDataSource} from '@angular/material/table';
import {ToastrService} from 'ngx-toastr';
import {UserService} from '../../../services/user.service';
import {User} from '../../../model/user.model';
import {ConfirmActionComponent} from '../../../dialog/confirm-action/confirm-action.component';
import {CommonUtils} from '../../../common/common.utils';
import {Constants} from '../../../common/constants';
import {AuthorizationService} from '../../../services/authorization.service';
import {TranslateService} from '@ngx-translate/core';
import {Observable} from 'rxjs';
import {format} from 'date-fns-legacy';
import {GenerateTokenComponent} from '../../../dialog/generate-token/generate-token.component';
import {forkJoin} from 'rxjs';
import {HttpClientService} from '../../../services/httpclient.service';
import {map} from 'rxjs/operators';

@Component({
  standalone: false,
  selector: 'app-user-list',
  templateUrl: './user-list.component.html',
  styleUrls: ['./user-list.component.css']
})
export class UserListComponent implements OnInit {

  dateFormat = format;
  hasPermission = CommonUtils.hasPermission;
  constants = Constants;
  public user: User;

  dataSource: MatTableDataSource<User> = new MatTableDataSource<User>();
  selection = new SelectionModel<User>(true, []);
  users: User[] = [];

  filteredValue_last: string = null;
  loading = true;

  constructor(
    private translate: TranslateService,
    private authorizationService: AuthorizationService,
    private dialog: MatDialog,
    private toastr: ToastrService,
    private route: ActivatedRoute, private router: Router, private http: HttpClientService,
    private userService: UserService
  ) {
    this.translate.setDefaultLang(this.authorizationService.getLanguage());
  }

  private paginator: MatPaginator;

  @ViewChild(MatPaginator, { static: false }) set matPaginator(mp: MatPaginator) {
    this.paginator = mp;
    this.setDataSourceAttributes();
  }

  private sort: MatSort;

  @ViewChild(MatSort, { static: false }) set matSort(ms: MatSort) {
    this.sort = ms;
    this.setDataSourceAttributes();
  }

  setDataSourceAttributes() {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  applyFilter(filterValue: string, key: string) {
    if (filterValue.length > 0 && key && !key.includes('Enter') && !key.includes('Escape')) {
      return;
    }
    if (key.includes('Escape')) {
      filterValue = '';
    }
    filterValue = filterValue.trim(); // Remove whitespace
    filterValue = filterValue.toLowerCase(); // Datasource defaults to lowercase matches
    this.filterData(filterValue);
    this.filteredValue_last = filterValue;
  }

  private filterData(filter: string) {
    setTimeout(() => {
      const res: User[] = [];
      this.users.forEach(user => {
        if (user.fid && user.fid.toLowerCase().includes(filter)) {
          res.push(user);
        } else if (user.name && user.name.toLowerCase().includes(filter)) {
          res.push(user);
        } else if (user.surname && user.surname.toLowerCase().includes(filter)) {
          res.push(user);
        } else if (user.login && user.login.toLowerCase().includes(filter)) {
          res.push(user);
        } else if (user.role && user.role.type.toLowerCase().includes(filter)) {
          res.push(user);
        }
      });
      this.dataSource.data = res;
    });
  }

  ngOnInit() {
    this.getData();
    this.user = this.authorizationService.getCurrentUser();
  }

  private getData() {
    this.loading = true;
    this.userService.get().subscribe(users => {
      this.users = users;
      this.dataSource.data = this.users.slice();
      this.loading = false;
    });
  }

  /** Whether the number of selected elements matches the total number of rows. */
  isAllSelected() {
    const numSelected = this.selection.selected.length;
    const numRows = this.dataSource.data.length;
    return numSelected === numRows;
  }

  /** Selects all rows if they are not all selected; otherwise clear selection. */
  masterToggle() {
    this.isAllSelected() ?
      this.selection.clear() :
      this.dataSource.data.forEach(row => this.selection.select(row));
  }

  doMenuAction(event: any) {
    if (event.value === 'demo-access') { this.dialog.open(DemoTokensComponent, {width: '1000px', maxWidth: '96vw', maxHeight: '92vh'}); return; }
    if (event.value.includes('remove')) {
      const ids: string[] = [];
      const fids: string[] = [];
      this.dataSource.data.forEach((row, index) => {
        if (this.selection.isSelected(row)) {
          ids.push(row.id);
          fids.push(row.fid);
        }
      });
      this.openRemoveConfirmDialog(ids, fids);
    }
    if (event.value.includes('refresh')) {
      this.getData();
    }
    if (event.value.includes('token')) {
      this.generateTokenModal();
    }
  }

  view(id: string) {
    this.router.navigate(['/users/' + id + '/view']);
  }

  edit(id: string) {
    this.router.navigate(['/users/' + id + '/edit']);
  }

  beforeRemove(id: string, fid: string) {
    const ids: string[] = [];
    const fids: string[] = [];
    ids.push(id);
    fids.push(fid);
    this.openRemoveConfirmDialog(ids, fids);
  }

  remove(id: string): Observable<any> {
    return new Observable((observer) => {
      this.userService.delete(id).subscribe(clients => {
        const list: User[] = this.dataSource.data;
        list.splice(list.findIndex(ob => ob.id === id), 1);
        this.users.splice(this.users.findIndex(ob => ob.id === id), 1);
        this.dataSource.data = list;
        this.selection.clear();
        observer.next(true);
      }, error => {
        observer.next(false);
      });
    });
  }

  openRemoveConfirmDialog(ids: string[], fids: string[]) {
    const entity: string = CommonUtils.getTranslation(this.translate, 'USER');
    const verb: string = CommonUtils.getTranslation(this.translate, 'DELETE');

    const dialogConfig = new MatDialogConfig();
    dialogConfig.disableClose = false;
    dialogConfig.autoFocus = true;
    dialogConfig.width = '35em';
    dialogConfig.data = {
      entity: entity.toLowerCase(),
      verb: verb,
      ids: ids,
      fids: fids
    };

    const reference = this.dialog.open(ConfirmActionComponent, dialogConfig);

    reference.afterClosed().subscribe(
      result => {
        if (result) {
          let oks = 0;
          let kos = 0;
          let total = 0;
          ids.forEach((id) => {
            this.remove(id).subscribe(
              res => {
                if (res) {
                  oks++;
                  total++;
                } else {
                  kos++;
                  total++;
                }
                if (ids.length === 1 && oks) {
                  this.toastr.success('User ' + fids[0] + ' has successfuly been deleted.');
                }
                if (ids.length > 1 && total === ids.length) {
                  this.toastr.warning(oks + ' user(s) deleted successfully, ' + kos + ' failed.');
                }
              }
            );
          });
        }
      }
    );
  }

  private generateTokenModal() {
    forkJoin([this.getIntegrationToken()]).subscribe(data => {
        const dialogConfig = new MatDialogConfig();
        dialogConfig.disableClose = false;
        dialogConfig.autoFocus = true;
        dialogConfig.width = '35em';
        dialogConfig.data = {
          token: data[0],
        };

        this.dialog.open(GenerateTokenComponent, dialogConfig);
      }
    );
  }

  getIntegrationToken(): Observable<string> {
    return this.http.post('api/token', {
      login: this.authorizationService.getCurrentUser().login,
      password: this.authorizationService.getCurrentUser().password,
      id: this.authorizationService.getCurrentUser().id,
      duration: 3 * 30 * 24 * 60
    }).pipe(map(response => response.token));
  }
}
