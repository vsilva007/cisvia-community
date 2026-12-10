import {Component, OnInit} from '@angular/core';
import {User} from '../../../../model/user.model';
import {ToastrService} from 'ngx-toastr';
import {MatDialog, MatDialogConfig} from '@angular/material/dialog';
import {AuthorizationService} from '../../../../services/authorization.service';
import {SelectionModel} from '@angular/cdk/collections';
import {CommonUtils} from '../../../../common/common.utils';
import {ConfirmActionComponent} from '../../../../dialog/confirm-action/confirm-action.component';
import {ActivatedRoute, Router} from '@angular/router';
import {Constants} from '../../../../common/constants';
import {LocationService} from '../../../../services/location.service';
import {Location} from '../../../../model/location.model';
import {TranslateService} from '@ngx-translate/core';
import {Observable} from 'rxjs';

@Component({
  standalone: false,
  selector: 'app-location-list',
  templateUrl: './location-list.component.html',
  styleUrls: ['./location-list.component.css']
})
export class LocationListComponent implements OnInit {
  hasPermission = CommonUtils.hasPermission;
  getOrDefault = CommonUtils.getOrDefault;
  constants = Constants;
  public user: User;

  selection = new SelectionModel<Location>(true, []);
  locations: Location[] = [];
  filteredLocations: Location[] = [];

  filteredValue_last: string = null;
  loading = true;

  constructor(
    private translate: TranslateService,
    private authorizationService: AuthorizationService,
    private dialog: MatDialog,
    private toastr: ToastrService,
    private route: ActivatedRoute, private router: Router,
    private locationService: LocationService
  ) {
    this.translate.setDefaultLang(this.authorizationService.getLanguage());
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
      this.filteredLocations = [];
      const res: Location[] = [];
      this.locations.forEach(location => {
        if (location.fid && location.fid.toLowerCase().includes(filter)) {
          res.push(location);
        } else if (location.name && location.name.toLowerCase().includes(filter)) {
          res.push(location);
        } else if (location.address && location.address.toLowerCase().includes(filter)) {
          res.push(location);
        } else if (location.latitude.toString().includes(filter)) {
          res.push(location);
        } else if (location.longitude.toString().includes(filter)) {
          res.push(location);
        } else if (location.contactName && location.contactName.toLowerCase().includes(filter)) {
          res.push(location);
        } else if (location.contactPhone && location.contactPhone.toLowerCase().includes(filter)) {
          res.push(location);
        } else if (location.hoseType && location.hoseType.toLowerCase().includes(filter)) {
          res.push(location);
        } else if (location.connectionType && location.connectionType.toLowerCase().includes(filter)) {
          res.push(location);
        }
      });
      this.filteredLocations = res;
    });
  }

  ngOnInit() {
    this.getData();
    this.user = this.authorizationService.getCurrentUser();
  }

  private getData() {
    this.loading = true;
    this.locationService.get().subscribe(locations => {
        this.locations = locations ? locations.length > 0 ? locations.slice() : [] : [];
        this.filteredLocations = this.locations;
      }, () => {
        console.log('error');
      },
      () => {
        this.loading = false;
      });
  }

  /** Whether the number of selected elements matches the total number of rows. */
  isAllSelected() {
    const numSelected = this.selection.selected.length;
    const numRows = this.filteredLocations.length;
    return numSelected === numRows;
  }

  /** Selects all rows if they are not all selected; otherwise clear selection. */
  masterToggle() {
    this.isAllSelected() ?
      this.selection.clear() :
      this.filteredLocations.forEach(row => this.selection.select(row));
  }

  doMenuAction(event: any) {
    if (event.value.includes('remove')) {
      const ids: { id, name }[] = [];
      const fids: string[] = [];
      this.filteredLocations.forEach((row, index) => {
        if (this.selection.isSelected(row)) {
          ids.push({id: row.id, name: row.name});
          fids.push(row.fid);
        }
      });
      this.openRemoveConfirmDialog(ids, fids);
    }
    if (event.value.includes('refresh')) {
      this.getData();
    }
  }

  view(id: string) {
    this.router.navigate(['/locations/' + id + '/view']);
  }

  edit(id: string) {
    this.router.navigate(['/locations/' + id + '/edit']);
  }

  beforeRemove(id: string, name: string, fid: string) {
    const ids: { id, name }[] = [];
    const fids: string[] = [];
    ids.push({id: id, name: name});
    fids.push(fid);
    this.openRemoveConfirmDialog(ids, fids);
  }

  remove(id: string): Observable<any> {
    return new Observable((observer) => {
      this.locationService.delete(id).subscribe(locations => {
        CommonUtils.removeFromListById(id, this.filteredLocations);
        CommonUtils.removeFromListById(id, this.locations);
        this.selection.clear();
        observer.next({status: true});
      }, error => {
        observer.next({status: false, error: error});
      });
    });
  }

  openRemoveConfirmDialog(ids: { id, name }[], fids: string[]) {
    const entity: string = CommonUtils.getTranslation(this.translate, 'LOCATION');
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
            this.remove(id.id).subscribe(
              res => {
                if (res.status) {
                  oks++;
                  total++;
                } else {
                  kos++;
                  total++;
                }
                if (ids.length === 1 && oks) {
                  this.toastr.success('Location ' + fids[0] + ' has successfuly been deleted.');
                }
                if (ids.length === 1 && kos) {
                  if (res.error.code) {
                    this.toastr.error(CommonUtils.getTranslation(this.translate, 'ERROR_' + res.error.code));
                  } else {
                    this.toastr.error('Fail deleting location ' + fids[0] + '.');
                  }
                }
                if (ids.length > 1 && total === ids.length) {
                  this.toastr.warning(oks + ' location(s) deleted successfully, ' + kos + ' failed.');
                }
              }
            );
          });
        }
      }
    );
  }
}
