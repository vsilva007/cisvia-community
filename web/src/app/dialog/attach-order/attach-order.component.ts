import {Component, Inject, OnInit} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialog, MatDialogRef} from '@angular/material/dialog';
import {MatTableDataSource} from '@angular/material/table';
import {User} from '../../model/user.model';
import {StatusService} from '../../services/status.service';
import {SelectionModel} from '@angular/cdk/collections';
import {Status} from '../../model/status.model';
import {CommonUtils} from '../../common/common.utils';
import {Order} from '../../model/order.model';
import {forkJoin} from 'rxjs';
import {Constants} from '../../common/constants';
import {AttachTerminalComponent} from '../attach-terminal/attach-terminal.component';
import {OrderClient} from '../../model/orderClient.model';
import {format} from 'date-fns-legacy';
import {OrderProduct} from '../../model/orderProduct.model';
import {TranslateService} from '@ngx-translate/core';

@Component({
  standalone: false,
  selector: 'app-attach-order',
  templateUrl: './attach-order.component.html',
  styleUrls: ['./attach-order.component.css']
})
export class AttachOrderComponent implements OnInit {

  hasPermission = CommonUtils.hasPermission;
  constants = Constants;
  public user: User;
  _order = Order;

  dateFormat = format;
  formatTimestampToDateTime = CommonUtils.formatTimestampToDateTime;
  formatDateTime = CommonUtils.formatDateTime;
  mapStatus = CommonUtils.mapStatus;
  mapStatusBadgeColor = CommonUtils.mapStatusBadgeColor;

  dataSource: MatTableDataSource<Order> = new MatTableDataSource<Order>();
  selection = new SelectionModel<Order>(false, []);
  orders: Order[] = [];

  statuses: Status[];

  loading = true;

  constructor(
    private translate: TranslateService,
    private dialogRef: MatDialogRef<AttachTerminalComponent>,
    @Inject(MAT_DIALOG_DATA) data,
    private dialog: MatDialog,
    private statusService: StatusService,
  ) {
    this.orders = data.orders;
    this.dataSource.data = this.orders;
    this.dataSource.data.forEach(row => {
      if (row.id === data.selectedOrder) {
        this.selection.select(row);
      }
    });
  }

  applyFilter(filterValue: string) {
    filterValue = filterValue.trim(); // Remove whitespace
    filterValue = filterValue.toLowerCase(); // Datasource defaults to lowercase matches
    this.filterData(filterValue);
  }

  ngOnInit() {
    this.getData();
  }

  private getData() {
    forkJoin(
      this.statusService.get('order'),
    ).subscribe(data => {
      this.statuses = data[0];
      this.loading = false;
    });
  }

  private filterData(filter: string) {
    setTimeout(() => {
      const multiFilter: string[] = filter.split('+');
      let filterArray: any[] = new Array(multiFilter.length);

      multiFilter.forEach((filterValue, index) => {
        let res: Order[] = [];
        filterValue = filterValue.trim();

        this.orders.forEach(order => {
          if (order.fid && order.fid.toLowerCase().includes(filterValue)) {
            res.push(order);
          } else if (order.terminal && order.terminal.name.toLowerCase().includes(filterValue)) {
            res.push(order);
          } else if (order.cae && order.cae.name.toLowerCase().includes(filterValue)) {
            res.push(order);
          } else if (this.mapStatus(order.status, this.statuses).includes(filterValue)) {
            res.push(order);
          } else if (this.formatDateTime(new Date(order.date)).includes(filterValue)) {
            res.push(order);
          } else {
            order.clients.some(client => {
              if (client.client.name.toLowerCase().includes(filterValue)) {
                res.push(order);
                return true;
              } else if (client.location.name.toLowerCase().includes(filterValue)) {
                res.push(order);
                return true;
              } else {
                client.products.some(product => {
                  if (product.product.name.toLowerCase().includes(filterValue)) {
                    res.push(order);
                    return true;
                  } else if (product.quantity.toString().includes(filterValue)) {
                    res.push(order);
                    return true;
                  }
                });
              }
            });
          }
        });
        filterArray[index] = res;
        res = null;
      });

      let filterResult: Order[] = this.orders.slice();
      filterArray.forEach((r, index) => {
        filterResult = filterResult.filter(value => -1 !== r.indexOf(value));
      });

      this.dataSource.data = filterResult;
      filterArray = null;
      filterResult = null;
    });
  }

  confirm() {
    this.dataSource.data.forEach(row => {
      if (this.selection.isSelected(row)) {
        this.dialogRef.close(
          row.id
        );
      }
    });
  }

  cancel() {
    this.dialogRef.close();
  }

  printClient(c: OrderClient): string {
    return '• ' + c.client.name + ' - ' + c.location.name;
  }

  formatProductOfOrder(product: OrderProduct): string {
    return product.product.name + ' (' + product.quantity + ' L)';
  }

  formatPendingQuantityProductOfOrder(product: OrderProduct): string {
    return CommonUtils.getTranslation(this.translate, 'PENDING') + '(' + (product.quantity - product.matchedQuantity) + ')';
  }
}
