import {Component, OnInit, ViewChild, ViewContainerRef} from '@angular/core';
import {User} from '../../../model/user.model';
import {CommonUtils} from '../../../common/common.utils';
import {Constants} from '../../../common/constants';
import {TranslateService} from '@ngx-translate/core';
import {ActivatedRoute, Router} from '@angular/router';
import {DataService} from '../../../services/data.service';
import {ToastrService} from 'ngx-toastr';
import {MatDialog} from '@angular/material/dialog';
import {MatTableDataSource} from '@angular/material/table';
import {AuthorizationService} from '../../../services/authorization.service';
import {forkJoin} from 'rxjs';
import {Summary} from '../../../model/summary.model';
import {SelectionModel} from '@angular/cdk/collections';
import {format, isAfter, isBefore, isEqual, isSameDay, isSameMonth, isSameYear} from 'date-fns-legacy';
import {UntypedFormBuilder, UntypedFormGroup, Validators} from '@angular/forms';
import {Location as BrowserLocation} from '@angular/common';
import {Table} from 'primeng/table';
import {downloadCsv} from '../../../common/csv-export';
import {SortEvent} from 'primeng/api';

@Component({
  standalone: false,
  selector: 'app-summary',
  templateUrl: './summary.component.html',
  styleUrls: ['./summary.component.css']
})
export class SummaryComponent implements OnInit {

  hasPermission = CommonUtils.hasPermission;
  constants = Constants;
  dateFormat = format;
  public user: User;

  public form: UntypedFormGroup;
  public errors = {
    data: {error: false, errorTag: ''}
  };

  loading: boolean = true;
  @ViewChild('dataTable', { static: false }) dataTable: Table;
  filterInputValue: string;

  dataSource: MatTableDataSource<Summary> = new MatTableDataSource<Summary>();
  selection = new SelectionModel<Summary>(true, []);
  summaryDates: number[];
  summaryList: Summary[];

  constructor(private translate: TranslateService,
              private authorizationService: AuthorizationService,
              private location: BrowserLocation,
              private dialog: MatDialog,
              private toastr: ToastrService, vcr: ViewContainerRef,
              private route: ActivatedRoute,
              private router: Router,
              private formBuilder: UntypedFormBuilder,
              private dataService: DataService) {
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
        let res: Summary[] = [];
        filterValue = filterValue.trim();

        this.summaryList.forEach(summary => {
          if (filterValue.startsWith('>') || filterValue.startsWith('<') || filterValue.startsWith('!')) {
            let operator: string = filterValue.charAt(0);
            let operands: string[] = filterValue.substring(1, filterValue.length).split('/');
            let today = CommonUtils.getStartOfDate(operands[0], operands[1], operands[2]);

            if (operator.includes('>') && isAfter(new Date(summary.date), today)) {
              res.push(summary);
            } else if (operator.includes('<') && isBefore(new Date(summary.date), today)) {
              res.push(summary);
            } else if (operator.includes('!') &&
              !(isSameDay(new Date(summary.date), today)
                && isSameMonth(new Date(summary.date), today)
                && isSameYear(new Date(summary.date), today))) {
              res.push(summary);
            }

          } else if (filterValue.startsWith('dif')) {
            let operator: string = filterValue.charAt(3);
            let operand: string = filterValue.substring(4, filterValue.length);
            if (operator.includes('>') && ((summary.countDeliveryNoteNoGeo - summary.statusError) > +operand)) {
              res.push(summary);
            } else if (operator.includes('<') && ((summary.countDeliveryNoteNoGeo - summary.statusError) < +operand)) {
              res.push(summary);
            } else if (operator.includes('=') && ((summary.countDeliveryNoteNoGeo - summary.statusError) === +operand)) {
              res.push(summary);
            }
          } else if (summary.licensePlate && summary.licensePlate.toLowerCase().includes(filterValue)) {
            res.push(summary);
          } else if (summary.base && summary.base.toLowerCase().includes(filterValue)) {
            res.push(summary);
          }
        });
        filterArray[index] = res;
        res = null;
      });

      let filterResult: Summary[] = this.summaryList.slice();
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
    this.form = this.formBuilder.group({
      data: ['', Validators.required]
    });
    this.getData();
    this.user = this.authorizationService.getCurrentUser();
  }

  private getData() {
    this.loading = true;
    forkJoin(
      this.dataService.getSummaryDates(),
      this.dataService.getSummaryByDate(new Date().getTime()),
    ).subscribe(data => {
      this.summaryDates = data[0];
      this.summaryList = data[1];
      this.dataSource.data = this.summaryList.slice();
      if (this.filterInputValue) {
        this.applyFilter(this.filterInputValue, 'Enter');
      }
      this.loading = false;
    });
  }

  private initErrors() {
    this.errors = {
      data: {error: false, errorTag: ''}
    };
  }

  submitForm() {
    this.initErrors();
    if (this.form.valid) {
      this.loading = true;
      this.dataService.getSummaryByDate(new Date(this.form.controls['data'].value).getTime()).subscribe(res => {
        this.summaryList = res;
        this.dataSource.data = this.summaryList.slice();
        this.loading = false;
      });
    } else {
      if (!this.form.controls['data'].valid) {
        this.errors.data = {error: true, errorTag: CommonUtils.getTranslation(this.translate, 'MANDATORY_DATE')};
      }
    }
  }

  resetForm() {
    this.initErrors();
    this.form.controls['data'].setValue('');
  }

  revalidateField(field: string) {
    this.errors[field] = {error: true, errorTag: ''};
  }

  doMenuAction(event: any) {
    if (event.value.includes('back')) {
      this.location.back();
    }
    if (event.value.includes('export')) {
      this.exportCSV();
    }
  }

  loadAll() {
    this.applyFilter('', 'Enter');
  }

  exportCSV() {
    var options = {
      showLabels: false,
      useBom: false,
      headers: [
        CommonUtils.getTranslation(this.translate, 'LICENSE_PLATE'),
        CommonUtils.getTranslation(this.translate, 'BASE'),
        CommonUtils.getTranslation(this.translate, 'GEO_DELIVERY_NOTE'),
        CommonUtils.getTranslation(this.translate, 'NOGEO_DELIVERY_NOTE'),
        CommonUtils.getTranslation(this.translate, 'STATUS_VALID'),
        CommonUtils.getTranslation(this.translate, 'STATUS_NODELIVERYNOTE2'),
        CommonUtils.getTranslation(this.translate, 'STATUS_BADTRUCK2'),
        CommonUtils.getTranslation(this.translate, 'STATUS_ERROR'),
        CommonUtils.getTranslation(this.translate, 'DIFFERENCE')
      ]
    };

    let data = [];
    this.dataSource.data.forEach(summary => {
      data.push(
        {
          licensePlate: summary.licensePlate,
          base: summary.base ? summary.base : Constants.DEFAULT_NO_VALUE_STRING,
          countDeliveryNoteGeo: summary.countDeliveryNoteGeo,
          countDeliveryNoteNoGeo: summary.countDeliveryNoteNoGeo,
          statusValid: summary.statusValid,
          statusNoDeliveryNote: summary.statusNoDeliveryNote,
          statusBadTruck: summary.statusBadTruck,
          statusError: summary.statusError,
          difference: summary.countDeliveryNoteNoGeo - summary.statusError
        }
      );
    });


    downloadCsv(data, 'summary_' + new Date(), options);
  }

  view(element: Summary) {
    let params = {date: new Date(this.form.controls['data'].value).getTime(), licensePlate: element.licensePlate};
    this.router.navigate(['/reports/'], {queryParams: params});
  }

  customSort(event: SortEvent) {
  }

  public myFilter = (d: Date): boolean => {
    let enabled: boolean = false;
    this.summaryDates.forEach(sum_date => {
      if (isEqual(d, sum_date)) {
        enabled = true;
        return true;
      }
    });
    return enabled;
  }

}
