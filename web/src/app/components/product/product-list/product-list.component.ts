import {Component, OnInit, ViewChild} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {SelectionModel} from '@angular/cdk/collections';
import {ToastrService} from 'ngx-toastr';
import {MatDialog, MatDialogConfig} from '@angular/material/dialog';
import {MatPaginator} from '@angular/material/paginator';
import {MatSort} from '@angular/material/sort';
import {MatTableDataSource} from '@angular/material/table';
import {Product} from '../../../model/product.model';
import {ProductService} from '../../../services/product.service';
import {ConfirmActionComponent} from '../../../dialog/confirm-action/confirm-action.component';
import {User} from '../../../model/user.model';
import {CommonUtils} from '../../../common/common.utils';
import {Constants} from '../../../common/constants';
import {AuthorizationService} from '../../../services/authorization.service';
import {TranslateService} from '@ngx-translate/core';
import {Observable} from 'rxjs';

@Component({
  standalone: false,
  selector: 'app-product-list',
  templateUrl: './product-list.component.html',
  styleUrls: ['./product-list.component.css']
})
export class ProductListComponent implements OnInit {

  hasPermission = CommonUtils.hasPermission;
  constants = Constants;
  public user: User;

  dataSource: MatTableDataSource<Product> = new MatTableDataSource<Product>();
  selection = new SelectionModel<Product>(true, []);
  products: Product[] = [];

  filteredValue_last: string = null;
  loading: boolean = true;

  constructor(
    private translate: TranslateService,
    private authorizationService: AuthorizationService,
    private dialog: MatDialog,
    private toastr: ToastrService,
    private route: ActivatedRoute, private router: Router,
    private productService: ProductService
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
      let res: Product[] = [];
      this.products.forEach(product => {
        if (product.fid && product.fid.toLowerCase().includes(filter)) {
          res.push(product);
        } else if (product.name && product.name.toLowerCase().includes(filter)) {
          res.push(product);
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
    this.productService.get().subscribe(products => {
      this.products = products;
      this.dataSource.data = this.products.slice();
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
    if (event.value.includes('remove')) {
      let ids: string[] = [];
      let fids: string[] = [];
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
  }

  view(id: string) {
    this.router.navigate(['/products/' + id + '/view']);
  }

  edit(id: string) {
    this.router.navigate(['/products/' + id + '/edit']);
  }

  beforeRemove(id: string, fid: string) {
    let ids: string[] = [];
    let fids: string[] = [];
    ids.push(id);
    fids.push(fid);
    this.openRemoveConfirmDialog(ids, fids);
  }

  remove(id: string): Observable<any> {
    return new Observable((observer) => {
      this.productService.delete(id).subscribe(clients => {
        let list: Product[] = this.dataSource.data;
        list.splice(list.findIndex(ob => ob.id === id), 1);
        this.products.splice(this.products.findIndex(ob => ob.id === id), 1);
        this.dataSource.data = list;
        this.selection.clear();
        observer.next(true);
      }, error => {
        observer.next(false);
      });
    });
  }

  openRemoveConfirmDialog(ids: string[], fids: string[]) {
    let entity: string = CommonUtils.getTranslation(this.translate, 'PRODUCT');
    let verb: string = CommonUtils.getTranslation(this.translate, 'DELETE');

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
          let oks: number = 0;
          let kos: number = 0;
          let total: number = 0;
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
                  this.toastr.success('Product ' + fids[0] + ' has successfuly been deleted.');
                }
                if (ids.length > 1 && total === ids.length) {
                  this.toastr.warning(oks + ' product(s) deleted successfully, ' + kos + ' failed.');
                }
              }
            );
          });
        }
      }
    );
  }

}
