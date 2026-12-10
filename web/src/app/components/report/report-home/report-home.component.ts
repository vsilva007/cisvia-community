import {Component, OnInit, ViewChild, ViewContainerRef} from '@angular/core';
import {MatDialog, MatDialogConfig} from '@angular/material/dialog';
import {MatTableDataSource} from '@angular/material/table';
import {Constants} from '../../../common/constants';
import {MapLoaderService} from '../../../services/map-loader.service';
import {CommonUtils} from '../../../common/common.utils';
import {ToastrService} from 'ngx-toastr';
import {ActivatedRoute, Router} from '@angular/router';
import {User} from '../../../model/user.model';
import {SelectionModel} from '@angular/cdk/collections';
import {AuthorizationService} from '../../../services/authorization.service';
import {Vehicle} from '../../../model/vehicle.model';
import {DataService} from '../../../services/data.service';
import {forkJoin} from 'rxjs';
import {Observable} from 'rxjs';
import {Veosat} from '../../../model/veosat.model';
import {UntypedFormBuilder, UntypedFormGroup, Validators} from '@angular/forms';
import {ShowLocationComponent} from '../../../dialog/show-location/show-location.component';
import {Coordonate} from '../../../model/coordonate.model';
import {downloadCsv} from '../../../common/csv-export';
import {TranslateService} from '@ngx-translate/core';
import {format, isAfter, isBefore, isSameDay, isSameMonth, isSameYear} from 'date-fns-legacy';
import {Table} from 'primeng/table';
import {UploadService} from '../../../services/upload.service';
import {HeptanStats} from '../../../model/heptanStats.model';
import {StatusService} from '../../../services/status.service';
import {Status} from '../../../model/status.model';
import {jsPDF} from 'jspdf';
import $ from 'jquery';

@Component({
  standalone: false,
  selector: 'app-report-home',
  templateUrl: './report-home.component.html',
  styleUrls: ['./report-home.component.css']
})
export class ReportHomeComponent implements OnInit {

  hasPermission = CommonUtils.hasPermission;
  constants = Constants;
  public user: User;
  mapStatusBadgeColor = CommonUtils.mapStatusBadgeColor;
  mapStatusBadgeString = CommonUtils.mapStatusBadgeString;
  formatTimestampToDateTime = CommonUtils.formatTimestampToDateTime;
  dateFormat = format;
  _veosat = Veosat;

  public form: UntypedFormGroup;
  public errors = {
    vehicle: {error: false, errorTag: ''},
    data: {error: false, errorTag: ''}
  };

  dataSource: MatTableDataSource<Veosat> = new MatTableDataSource<Veosat>();
  selection = new SelectionModel<Veosat>(true, []);
  veosats: Veosat[] = [];
  vehicles: Vehicle[] = [];
  selectedVehicles = [];
  stats: HeptanStats;
  dateParam: number = undefined;
  licensePlateParam: string = undefined;

  expansionPanelOpened: boolean = false;
  statuses: Status[];
  reviewStatuses: Status[];

  loading: boolean = true;
  @ViewChild('owlDate', { static: false }) owlDate;
  @ViewChild('dataTable', { static: false }) dataTable: Table;
  filterInputValue: string;
  pageOffset: number = 1;
  allLoaded: boolean = false;

  public pieChart = {
    chartType: 'PieChart',
    dataTable: [
      ['Task', 'Hours per Day'],
      ['INSIDE', 11],
      ['VALID_PD', 2],
      ['VALID', 2],
      ['ERROR', 7]
    ],
    //opt_firstRowIsData: true,
    options: {
      'containerId': 'chart_div',
      'width': '300',
      'height': '180'
    },
  };

  constructor(
    public translate: TranslateService,
    private authorizationService: AuthorizationService,
    private dialog: MatDialog,
    private toastr: ToastrService, vcr: ViewContainerRef,
    private route: ActivatedRoute,
    private router: Router,
    private formBuilder: UntypedFormBuilder,
    private statusService: StatusService,
    private dataService: DataService,
    private uploadService: UploadService,
    private mapLoader: MapLoaderService
  ) {
    this.translate.setDefaultLang(this.authorizationService.getLanguage());
    //this.toastr.setRootViewContainerRef(vcr);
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
    this.filterInputValue = filterValue;
    this.filterData(filterValue);

  }

  private filterData(filter: string) {
    setTimeout(() => {
      let multiFilter: string[] = filter.split('+');
      let filterArray: any[] = new Array(multiFilter.length);

      multiFilter.forEach((filterValue, index) => {
        let res: Veosat[] = [];
        filterValue = filterValue.trim();

        this.veosats.forEach(veosat => {
          if ((filterValue.startsWith('>') || filterValue.startsWith('<') || filterValue.startsWith('!')) &&
            (filterValue.includes('/') || filterValue.includes('0') || filterValue.includes('1') || filterValue.includes('2'))) {
            let operator: string = filterValue.charAt(0);
            let operands: string[] = filterValue.substring(1, filterValue.length).split('/');
            let today = CommonUtils.getStartOfDate(operands[0], operands[1], operands[2]);

            if (operator.includes('>') && isAfter(new Date(veosat.fecha), today)) {
              res.push(veosat);
            } else if (operator.includes('<') && isBefore(new Date(veosat.fecha), today)) {
              res.push(veosat);
            } else if (operator.includes('!') &&
              !(isSameDay(new Date(veosat.fecha), today)
                && isSameMonth(new Date(veosat.fecha), today)
                && isSameYear(new Date(veosat.fecha), today))) {
              res.push(veosat);
            }

          } else if (veosat.matricula && veosat.matricula.toLowerCase().includes(filterValue)) {
            res.push(veosat);
          } else if (veosat.terminal && veosat.terminal.toLowerCase().includes(filterValue)) {
            res.push(veosat);
          } else if (veosat.base && veosat.base.toLowerCase().includes(filterValue)) {
            res.push(veosat);
          } else if (!veosat.base && filterValue.startsWith('!base')) {
            res.push(veosat);
          } else if (veosat.client && veosat.client.toLowerCase().includes(filterValue)) {
            res.push(veosat);
          } else if (!veosat.client && filterValue.startsWith('!client')) {
            res.push(veosat);
          } else if (veosat.latitude && veosat.latitude.toString().includes(filterValue)) {
            res.push(veosat);
          } else if (veosat.longitude && veosat.longitude.toString().includes(filterValue)) {
            res.push(veosat);
          } else if (veosat.critic === true && filterValue.startsWith('sos')) {
            res.push(veosat);
          } else if (veosat.critic === false && filterValue.startsWith('!sos')) {
            res.push(veosat);
          } else if (veosat.noPosition === true && filterValue.startsWith('!pos')) {
            res.push(veosat);
          } else if (veosat.noPosition === false && filterValue.startsWith('pos')) {
            res.push(veosat);
          } else if (this.mapStatusBadgeString(this.translate, veosat.status, this.statuses).toLowerCase().includes(filterValue.toLowerCase())) {
            res.push(veosat);
          } else if (this.mapStatusBadgeString(this.translate, veosat.reviewStatus, this.reviewStatuses).toLowerCase().startsWith(filterValue.toLowerCase())) {
            res.push(veosat);
          } else if (veosat.additionalInfo && (veosat.additionalInfo.toLowerCase().includes(filterValue) || CommonUtils.getTranslation(this.translate, 'FOUND_TRUCK').toLowerCase().includes(filterValue))) {
            res.push(veosat);
          }
        });
        filterArray[index] = res;
        res = null;
      });

      let filterResult: Veosat[] = this.veosats.slice();
      filterArray.forEach((r, index) => {
        filterResult = filterResult.filter(value => -1 !== r.indexOf(value));
      });

      this.dataSource.data = filterResult;
      if (this.dataSource.data.length > 0) {
        this.dataTable.first = 0;
      }

      filterArray = null;
      filterResult = null;
    });
  }

  ngOnInit() {
    this.user = this.authorizationService.getCurrentUser();

    this.form = this.formBuilder.group({
      vehicle: ['', Validators.required],
      data: ['', Validators.required]
    });

    this.route.queryParams.subscribe(
      params => {
        this.dateParam = params['date'];
        this.licensePlateParam = params['licensePlate'];

        let dates = [];
        dates.push(CommonUtils.formatDate(new Date(+this.dateParam)));
        let vehicles = [];
        vehicles.push(this.licensePlateParam);

        if (this.dateParam && this.licensePlateParam) {
          let params = {
            vehicle: vehicles,
            data: dates
          };
          this.getData(true, params);
        } else {
          this.getData(false);
        }
      }
    );
  }

  private getData(filteredData: boolean, params?: any) {
    this.loading = true;
    this.expansionPanelOpened = false;
    forkJoin(
      this.statusService.get('veosat'),
      this.statusService.get('veosatReview'),
      this.dataService.getVehicles(),
      this.uploadService.stats()
    ).subscribe(data => {
      this.statuses = data[0];
      this.reviewStatuses = data[1];
      this.vehicles = data[2];
      this.stats = data[3];
      if (!filteredData) {
        this.dataService.getVeosatData().subscribe(res => {
          this.veosats = res;
          this.dataSource.data = this.veosats.slice();
          this.loading = false;
        }, error => {
          this.loading = false;
        });
      } else {
        this.getVeosatFilteredData(params);
      }
    }, error => {
      this.loading = false;
    });
  }

  /** Whether the number of selected elements matches the total number of rows. */
  isAllSelected() {
    const numSelected = this.selection.selected.length;
    const numRows = this.veosats.length;
    return numSelected === numRows;
  }

  /** Selects all rows if they are not all selected; otherwise clear selection. */
  masterToggle() {
    this.isAllSelected() ?
      this.selection.clear() :
      this.dataSource.data.forEach(row => this.selection.select(row));
  }

  doMenuAction(event: any) {
    if (event.value.includes('refresh')) {
      this.getData(false);
    }
    if (event.value.includes('export')) {
      this.exportCSV();
    }
    if (event.value.includes('pdf')) {
      this.exportPDF();
    }
    if (event.value.includes('view')) {
      let coords: Coordonate[] = [];
      this.dataSource.data.forEach((row, index) => {
        if (this.selection.isSelected(row)) {
          coords.push(new Coordonate(row.id, row.matricula, this.formatTimestampToDateTime(row.fecha), row.latitude, row.longitude));
        }
      });
      this.openMapDialog(coords);
    }
  }

  view(element: Veosat) {
    let coords: Coordonate[] = [];
    coords.push(new Coordonate(element.id, element.matricula, this.formatTimestampToDateTime(element.fecha), element.latitude, element.longitude));
    this.openMapDialog(coords);
  }

  showNearClients(element) {
    this.dataService.getNearClients({id: element.id}).subscribe(
      res => {
        console.log(res);
      }
    );
  }

  private initErrors() {
    this.errors = {
      vehicle: {error: false, errorTag: ''},
      data: {error: false, errorTag: ''}
    };
  }

  submitForm() {
    this.initErrors();
    if (this.form.valid) {
      let dates = [];
      this.form.value.data.forEach(d => {
        dates.push(CommonUtils.formatStrDate(d));
      });
      let params = {
        vehicle: this.form.value.vehicle,
        data: dates
      };
      this.getVeosatFilteredData(params);
    } else {
      if (!this.form.controls['vehicle'].valid) {
        this.errors.vehicle = {error: true, errorTag: CommonUtils.getTranslation(this.translate, 'MANDATORY_VEHICLE')};
      }
      if (!this.form.controls['data'].valid) {
        this.errors.data = {error: true, errorTag: CommonUtils.getTranslation(this.translate, 'MANDATORY_DATE')};
      }
    }
  }

  private getVeosatFilteredData(params: any) {
    this.loading = true;
    this.expansionPanelOpened = true;
    this.dataService.getVeosatFilteredData(params).subscribe(
      veosats => {
        this.toastr.info('Data loaded successfully');
        this.veosats = veosats;
        this.dataSource.data = this.veosats.slice();
        this.setForm(params);
        this.loading = false;
      },
      error => {
        this.toastr.error('Error loading data');
        this.loading = false;
      }
    );
  }

  resetForm() {
    this.initErrors();
    this.form.controls['vehicle'].setValue([]);
    this.form.controls['data'].setValue('');
    this.owlDate.nativeElement.value = '';
    this.form.controls['data'].setErrors(null);
  }

  setForm(params: any) {
    this.initErrors();
    this.form.controls['vehicle'].setValue(params.vehicle);
    this.selectedVehicles = params.vehicle;
    this.form.controls['data'].setValue(
      params.data.length > 1 && !params.data[1].includes('1970') ?
        [CommonUtils.parseOwlDate(params.data[0]), CommonUtils.parseOwlDate(params.data[1])] :
        [CommonUtils.parseOwlDate(params.data[0])]
    );
    this.form.controls['data'].setErrors(null);
  }

  revalidateField(field: string) {
    this.errors[field] = {error: true, errorTag: ''};
  }

  openMapDialog(coordonates: Coordonate[]) {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.disableClose = false;
    dialogConfig.autoFocus = true;
    dialogConfig.width = '95em';
    dialogConfig.data = {
      coordonates: coordonates
    };

    const reference = this.dialog.open(ShowLocationComponent, dialogConfig);
  }

  exportCSV() {
    var options = {
      showLabels: false,
      useBom: false,
      headers: [
        CommonUtils.getTranslation(this.translate, 'LICENSE_PLATE'),
        CommonUtils.getTranslation(this.translate, 'BASE'),
        CommonUtils.getTranslation(this.translate, 'CLIENT'),
        CommonUtils.getTranslation(this.translate, 'DATE'),
        CommonUtils.getTranslation(this.translate, 'LATITUDE'),
        CommonUtils.getTranslation(this.translate, 'LONGITUDE'),
        CommonUtils.getTranslation(this.translate, 'UNLOAD_STATUS'),
        CommonUtils.getTranslation(this.translate, 'MORE_INFO'),
        CommonUtils.getTranslation(this.translate, 'REVIEW_STATUS')
      ]
    };

    let data = [];
    this.dataSource.data.forEach(veosat => {
      data.push(
        {
          matricula: veosat.matricula,
          base: veosat.base ? veosat.base : Constants.DEFAULT_NO_VALUE_STRING,
          client: veosat.client ? veosat.client : Constants.DEFAULT_NO_VALUE_STRING,
          date: this.formatTimestampToDateTime(veosat.fecha),
          latitude: veosat.latitude,
          longitude: veosat.longitude,
          status: this.mapStatusBadgeString(this.translate, veosat.status, this.statuses),
          info: this.evaluateAdditionalInfo(veosat),
          reviewStatus: this.mapStatusBadgeString(this.translate, veosat.reviewStatus, this.reviewStatuses),
        }
      );
    });


    downloadCsv(data, 'report_' + format(new Date(), 'DDMMYYYYHHmmSS'), options);
  }

  selectAll() {
    this.selectedVehicles = this.vehicles.map(x => x.matricula);
  }

  unselectAll() {
    this.selectedVehicles = [];
  }

  // pageChanged(page: any) {
  //   if (this.allLoaded) return;
  //   if (page.pageIndex * page.pageSize >= page.length - page.pageSize) {
  //     this.pageOffset++;
  //     this.dataSource.data = this.veosats.slice(0, this.pageOffset * 1000);
  //   }
  // }

  loadAll() {
    this.allLoaded = true;
    this.dataSource.data = this.veosats.slice();
    this.filterInputValue = '';
  }

  setFilterStatus(status: string) {
    this.applyFilter(status, 'Enter');
  }

  evaluateOuterStrokeColor(percent: number): string {
    if (percent >= 40 && percent <= 60) {
      return '#78C000';
    }
  }

  evaluateInnerStrokeColor(percent: number) {
    if (percent >= 40 && percent <= 60) {
      return '#C7E596';
    }
  }

  expansionPanelClose() {
    this.expansionPanelOpened = false;
  }

  expansionPanelOpen() {
    this.expansionPanelOpened = true;
  }

  private resetEditMode() {
    this.dataSource.data.forEach(e => {
      e.editReviewStatus = false;
    });
  }

  goLiveEditModeForStatus(element: Veosat) {
    this.resetEditMode();
    if (!element) {
      return;
    }
    element.editReviewStatus = !element.editReviewStatus;

    setTimeout(() => {
      $('#veosat_' + element.id).focus();
    });
  }

  elementStatusChanges(element: Veosat, reviewStatus: any) {
    this.resetEditMode();
    $('#veosat_' + element.id).unbind();

    if (reviewStatus === 'cancel') {
      return;
    }

    let current: Veosat = this.veosats.find(pt => pt.id === element.id);
    if (current.reviewStatus === reviewStatus) {
      return;
    }

    this.updateVeosatStatus(element, reviewStatus);
  }

  private updateVeosatStatus(veosat: Veosat, status: any) {
    this.dataService.updateStatus(veosat.id, status).subscribe(
      veosat => {
        let current: Veosat = this.veosats.find(element => element.id === veosat.id);
        current.reviewStatus = veosat.reviewStatus;
        this.toastr.success(CommonUtils.getTranslation(this.translate, 'TOAST_UPDATE_STATUS_OK',
          {value1: CommonUtils.mapStatusBadgeString(this.translate, current.reviewStatus, this.reviewStatuses)}));
      },
      error => {
        if (!error?.notified) this.toastr.error(CommonUtils.getTranslation(this.translate, 'TOAST_UPDATE_STATUS_KO'));
      }
    );
  }

  public evaluateAdditionalInfo(veosat: Veosat): string {
    if (veosat.status === Veosat.STATUS_BADTRUCK) {
      return CommonUtils.getTranslation(this.translate, 'FOUND_TRUCK', {value1: veosat.additionalInfo});
    } else if (veosat.status === Veosat.STATUS_ERROR && veosat.noPosition) {
      return CommonUtils.getTranslation(this.translate, 'NO_POSITION_IN_HEPTAN');
    } else if (veosat.status === Veosat.STATUS_ERROR && veosat.critic && !veosat.noPosition) {
      return CommonUtils.getTranslation(this.translate, 'FRAUD_POSSIBLE');
    } else if (veosat.status === Veosat.STATUS_VALID && !veosat.client) {
      return veosat.terminal ? CommonUtils.getTranslation(this.translate, 'ON_TERMINAL', {value1: veosat.terminal}) : Constants.DEFAULT_NO_VALUE_STRING;
    } else if (veosat.status === Veosat.STATUS_NODELIVERYNOTE) {
      return CommonUtils.getTranslation(this.translate, 'BASE_AND_CLIENT_POTENTIALS');
    } else {
      return Constants.DEFAULT_NO_VALUE_STRING;
    }
  }

  public evaluateAdditionalInfoColor(veosat: Veosat): any {
    if (veosat.status === Veosat.STATUS_ERROR && veosat.critic && !veosat.noPosition) {
      return {'color': 'red'};
    }
    return {};
  }

  public exportPDF() {
    this.loading = true;
    let imageCount: number = 0;
    let pdf = new jsPDF('p', 'mm', 'a4'); // A4 size page of PDF
    this.dataSource.data.forEach((veosat, index) => {
      let pushpinCode = 16;
      if (veosat.status !== 1) {
        pushpinCode = 18;
      }

      this.loadImage(veosat, pushpinCode).subscribe(imageResponse => {
        pdf.setTextColor(100);
        pdf.setFont('helvetica', 'bold');
        pdf.text(CommonUtils.getTranslation(this.translate, 'LICENSE_PLATE'), 20, 20);
        pdf.setFont('helvetica', 'normal');
        pdf.text(CommonUtils.getTranslation(this.translate, 'BASE'), 20, 30);
        pdf.text(CommonUtils.getTranslation(this.translate, 'CLIENT'), 20, 40);
        pdf.text(CommonUtils.getTranslation(this.translate, 'DATE'), 20, 50);
        pdf.text(CommonUtils.getTranslation(this.translate, 'LATITUDE'), 20, 60);
        pdf.text(CommonUtils.getTranslation(this.translate, 'LONGITUDE'), 20, 70);
        pdf.text(CommonUtils.getTranslation(this.translate, 'UNLOAD_STATUS'), 20, 80);
        pdf.text(CommonUtils.getTranslation(this.translate, 'MORE_INFO'), 20, 90);
        pdf.text(CommonUtils.getTranslation(this.translate, 'REVIEW_STATUS'), 20, 100);

        pdf.setTextColor(0, 0, 0);
        pdf.setFont('helvetica', 'bold');
        pdf.text(veosat.matricula, 90, 20);
        pdf.setFont('helvetica', 'normal');
        pdf.text(veosat.base ? veosat.base : Constants.DEFAULT_NO_VALUE_STRING, 90, 30);
        pdf.text(veosat.client ? veosat.client : Constants.DEFAULT_NO_VALUE_STRING, 90, 40);
        pdf.text(this.formatTimestampToDateTime(veosat.fecha) + '', 90, 50);
        pdf.text(veosat.latitude + '', 90, 60);
        pdf.text(veosat.longitude + '', 90, 70);
        switch (veosat.status) {
          case 1:
            pdf.setTextColor(26, 187, 156);
            break;
          case -1:
            pdf.setTextColor(231, 76, 60);
            break;
          case -2:
            pdf.setTextColor(243, 156, 18);
            break;
          case -3:
            pdf.setTextColor(204, 204, 0);
            break;
        }
        pdf.text(this.mapStatusBadgeString(this.translate, veosat.status, this.statuses), 90, 80);
        pdf.setTextColor(0, 0, 0);
        pdf.text(this.evaluateAdditionalInfo(veosat), 90, 90);
        switch (veosat.reviewStatus) {
          case 0:
            pdf.setTextColor(52, 152, 219);
            break;
          case 1:
            pdf.setTextColor(26, 187, 156);
            break;
          case -1:
            pdf.setTextColor(231, 76, 60);
            break;
        }
        pdf.text(this.mapStatusBadgeString(this.translate, veosat.reviewStatus, this.reviewStatuses), 90, 100);


        if (imageResponse) pdf.addImage(imageResponse, 'JPEG', 20, 120, 150, 150, 'map' + imageCount);
        else pdf.text(this.translate.instant('MAP_LOAD_ERROR'), 20, 130);
        pdf.addPage();

        imageCount++;
        if (this.dataSource.data.length === imageCount) {
          pdf.save('report_' + format(new Date(), 'DDMMYYYYHHmmSS') + '.pdf');
          this.loading = false;
        }
      });
    });
  }

  private loadImage(veosat, pushpinCode: number): Observable<HTMLImageElement | null> {
    return new Observable(observer => {
      const img = new Image();
      const finish = (image: HTMLImageElement | null) => {
        if (!observer.closed) { observer.next(image); observer.complete(); }
      };
      const timeout = setTimeout(() => finish(null), 15000);
      img.crossOrigin = 'anonymous';
      img.onload = () => finish(img);
      img.onerror = () => finish(null);
      this.mapLoader.getConfiguration().then(keys => {
        if (observer.closed) return;
        if (!keys.bing) { finish(null); return; }
        img.src = 'https://dev.virtualearth.net/REST/v1/Imagery/Map/AerialWithLabels/' + veosat.latitude + ',' + veosat.longitude + '/18?mapSize=500,500&pp=' + veosat.latitude + ',' + veosat.longitude + ';' + pushpinCode + '&key=' + encodeURIComponent(keys.bing);
      }).catch(() => finish(null));
      return () => { clearTimeout(timeout); img.onload = null; img.onerror = null; };
    });
  }

// function() {
  //   var getImageFromUrl = function(url, callback) {
  //     var img = new Image();
  //     img.onError = function() {
  //       alert('Cannot load image: "'+url+'"');
  //     };
  //     img.onload = function() {
  //       callback(img);
  //     };
  //     img.src = url;
  //   }
  //
  //   var createPDF = function(imgData) {
  //     var doc = new jsPDF('p', 'pt', 'a4');
  //     var width = doc.internal.pageSize.width;
  //     var height = doc.internal.pageSize.height;
  //     var options = {
  //       pagesplit: true
  //     };
  //     doc.text(10, 20, 'Crazy Monkey');
  //     var h1=50;
  //     var aspectwidth1= (height-h1)*(9/16);
  //     doc.addImage(imgData, 'JPEG', 10, h1, aspectwidth1, (height-h1), 'monkey');
  //     doc.addPage();
  //     doc.text(10, 20, 'Hello World');
  //     var h2=30;
  //     var aspectwidth2= (height-h2)*(9/16);
  //     doc.addImage(imgData, 'JPEG', 10, h2, aspectwidth2, (height-h2), 'monkey');
  //     doc.output('datauri');
  //   }
  //   getImageFromUrl('thinking-monkey.jpg', createPDF);
  // }
}

