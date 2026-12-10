import {LocationPickerService} from '../../../../services/location-picker.service';
import {Component, Inject, Input, OnInit} from '@angular/core';
import {Location} from '../../../../model/location.model';
import {ConstantService} from '../../../../services/constant.service';
import {ToastrService} from 'ngx-toastr';
import {AuthorizationService} from '../../../../services/authorization.service';
import {UntypedFormBuilder, UntypedFormGroup, Validators} from '@angular/forms';
import {MAT_DIALOG_DATA, MatDialog, MatDialogConfig, MatDialogRef} from '@angular/material/dialog';
import {ActivatedRoute, Router} from '@angular/router';
import {Location as BrowserLocation} from '@angular/common';
import {Constant} from '../../../../model/constant.model';
import {forkJoin} from 'rxjs';
import {LocationService} from '../../../../services/location.service';
import {Constants} from '../../../../common/constants';
import {TranslateService} from '@ngx-translate/core';
import {BaseService} from '../../../../services/base.service';
import {Base} from '../../../../model/base.model';
import {CommonUtils} from '../../../../common/common.utils';

@Component({
  standalone: false,
  selector: 'app-add-location',
  templateUrl: './add-location.component.html',
  styleUrls: ['./add-location.component.css']
})
export class AddLocationComponent implements OnInit {

  constants = Constants;

  @Input() showDefaultButtons = true;
  public form: UntypedFormGroup;
  public serverError: any;
  public errors = {
    name: {error: false, errorTag: ''},
    address: {error: false, errorTag: ''},
    latitude: {error: false, errorTag: ''},
    longitude: {error: false, errorTag: ''},
    contactName: {error: false, errorTag: ''},
    contactPhone: {error: false, errorTag: ''},
    hoseType: {error: false, errorTag: ''},
    connectionType: {error: false, errorTag: ''},
    notes: {error: false, errorTag: ''},
    bases: {error: false, errorTag: ''}
  };

  hoseTypes: Constant[] = [];
  bases: Base[];
  availableBases: Base[] = [];
  selectedBases: Base[] = [];

  loading = true;
  isPopup = false;

  constructor(
    private locationPicker: LocationPickerService,
    private translate: TranslateService,
    private dialogRef: MatDialogRef<AddLocationComponent>,
    @Inject(MAT_DIALOG_DATA) data,
    private toastr: ToastrService,
    private route: ActivatedRoute,
    private router: Router,
    private dialog: MatDialog,
    private browserLocation: BrowserLocation,
    private authorizationService: AuthorizationService,
    private formBuilder: UntypedFormBuilder,
    private locationService: LocationService,
    private constantService: ConstantService,
    private baseService: BaseService
  ) {
    this.loading = true;
    this.translate.setDefaultLang(this.authorizationService.getLanguage());
    if (data.popup) {
      this.isPopup = true;
      this.showDefaultButtons = false;
    }
  }

  ngOnInit() {
    this.form = this.formBuilder.group({
      name: ['', Validators.required],
      address: [{value: '', disabled: true}, Validators.required],
      latitude: [{value: '', disabled: true}, Validators.required],
      longitude: [{value: '', disabled: true}, Validators.required],
      contactName: ['', Validators.required],
      contactPhone: ['', Validators.required],
      hoseType: [''],
      connectionType: [''],
      notes: ['']
    });
    forkJoin(
      this.constantService.get<Constant>('hoseType'),
      this.baseService.get()
    ).subscribe(data => {
      this.hoseTypes = data[0];
      this.bases = data[1];
      this.availableBases = this.bases.slice();
      this.loading = false;
    });
  }

  private initErrors() {
    this.errors = {
      name: {error: false, errorTag: ''},
      address: {error: false, errorTag: ''},
      latitude: {error: false, errorTag: ''},
      longitude: {error: false, errorTag: ''},
      contactName: {error: false, errorTag: ''},
      contactPhone: {error: false, errorTag: ''},
      hoseType: {error: false, errorTag: ''},
      connectionType: {error: false, errorTag: ''},
      notes: {error: false, errorTag: ''},
      bases: {error: false, errorTag: ''}
    };
  }

  resetForm() {
    this.form.controls['name'].setValue('');
    this.form.controls['address'].setValue('');
    this.form.controls['latitude'].setValue('');
    this.form.controls['longitude'].setValue('');
    this.form.controls['contactName'].setValue('');
    this.form.controls['contactPhone'].setValue('');
    this.form.controls['hoseType'].setValue('');
    this.form.controls['connectionType'].setValue('');
    this.form.controls['notes'].setValue('');
    this.availableBases = this.bases.slice();
    this.selectedBases = [];
    this.initErrors();
  }

  public submitForm() {
    this.initErrors();
    if (this.validateForm()) {
      const params = this.createLocation();
      this.locationService.add(params).subscribe(
        location => this.returnToLocations(location),
        error => !error?.notified && this.toastr.error('Location has not been created')
      );
    }
  }

  private createLocation() {
    const params = {
      name: this.form.controls['name'].value,
      address: this.form.controls['address'].value,
      latitude: this.form.controls['latitude'].value,
      longitude: this.form.controls['longitude'].value,
      contactName: this.form.controls['contactName'].value,
      contactPhone: this.form.controls['contactPhone'].value,
      hoseType: this.form.controls['hoseType'].value,
      connectionType: this.form.controls['connectionType'].value,
      notes: this.form.controls['notes'].value,
      basesList: this.selectedBases
    };
    return params;
  }

  private validateForm(): boolean {
    if (this.form.valid &&
      this.selectedBases.length > 0
    ) {
      return true;
    } else {
      if (!this.form.controls['name'].valid) {
        this.errors.name = {error: true, errorTag: 'FIELD_REQUIRED'};
      }
      if (!this.form.controls['address'].value) {
        this.errors.address = {error: true, errorTag: 'FIELD_REQUIRED'};
      }
      if (!this.form.controls['latitude'].value) {
        this.errors.latitude = {error: true, errorTag: 'FIELD_REQUIRED'};
      }
      if (!this.form.controls['longitude'].value) {
        this.errors.longitude = {error: true, errorTag: 'FIELD_REQUIRED'};
      }
      if (!this.form.controls['contactName'].valid) {
        this.errors.contactName = {error: true, errorTag: 'FIELD_REQUIRED'};
      }
      if (!this.form.controls['contactPhone'].valid) {
        this.errors.contactPhone = {error: true, errorTag: 'FIELD_REQUIRED'};
      }
      if (this.selectedBases.length === 0) {
        this.errors.bases = {error: true, errorTag: 'FIELD_REQUIRED'};
      }
      return false;
    }
  }

  private returnToLocations(location: Location) {
    this.toastr.success('Location ' + location.fid + ' has successfuly been created.');
    this.router.navigate(['/locations']);
  }

  cancel() {
    this.browserLocation.back();
  }

  close() {
    this.dialogRef.close();
  }

  confirm() {
    if (this.validateForm()) {
      this.dialogRef.close(this.createLocation());
    }
  }

  revalidateField(field: string) {
    this.errors[field] = {error: true, errorTag: ''};
  }

  searchLocation() {
    this.locationPicker.select(this.form, this.errors);
  }

  orderAvailableBases() {
    this.availableBases = this.availableBases.sort((a, b) => {
      return CommonUtils.stringAsciiToNumber(a.name) - CommonUtils.stringAsciiToNumber(b.name);
    });
  }

  orderSelectedBases() {
    this.selectedBases = this.selectedBases.sort((a, b) => {
      return CommonUtils.stringAsciiToNumber(a.name) - CommonUtils.stringAsciiToNumber(b.name);
    });
    this.revalidateField('bases');
  }

}
