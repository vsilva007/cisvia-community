import {LocationPickerService} from '../../../../services/location-picker.service';
import {Component, OnInit} from '@angular/core';
import {Location} from '../../../../model/location.model';
import {ConstantService} from '../../../../services/constant.service';
import {ToastrService} from 'ngx-toastr';
import {AuthorizationService} from '../../../../services/authorization.service';
import {UntypedFormBuilder, UntypedFormGroup, Validators} from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';
import {Location as BrowserLocation} from '@angular/common';
import {LocationService} from '../../../../services/location.service';
import {forkJoin} from 'rxjs';
import {MatDialog, MatDialogConfig} from '@angular/material/dialog';
import {Constants} from '../../../../common/constants';
import {Constant} from '../../../../model/constant.model';
import {TranslateService} from '@ngx-translate/core';
import {Base} from '../../../../model/base.model';
import {CommonUtils} from '../../../../common/common.utils';
import {BaseService} from '../../../../services/base.service';

@Component({
  standalone: false,
  selector: 'app-edit-location',
  templateUrl: './edit-location.component.html',
  styleUrls: ['./edit-location.component.css']
})
export class EditLocationComponent implements OnInit {

  constants = Constants;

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
  location: Location;
  bases: Base[];
  availableBases: Base[] = [];
  selectedBases: Base[] = [];

  loading = true;

  constructor(
    private locationPicker: LocationPickerService,
    private translate: TranslateService,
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
  }

  ngOnInit() {
    this.form = this.formBuilder.group({
      id: ['', Validators.required],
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
    this.route.params.subscribe(
      params => {
        forkJoin(
          this.locationService.getById({id: params['id']}),
          this.constantService.get<Constant>('hoseType'),
          this.baseService.get()
        ).subscribe(data => {
          this.location = data[0];
          this.hoseTypes = data[1];
          this.bases = data[2];
          this.availableBases = this.bases.slice();
          this.resetForm();
          this.loading = false;
        });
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
    this.form.controls['id'].setValue(this.location.id);
    this.form.controls['name'].setValue(this.location.name);
    this.form.controls['address'].setValue(this.location.address);
    this.form.controls['latitude'].setValue(this.location.latitude);
    this.form.controls['longitude'].setValue(this.location.longitude);
    this.form.controls['contactName'].setValue(this.location.contactName);
    this.form.controls['contactPhone'].setValue(this.location.contactPhone);
    this.form.controls['hoseType'].setValue(this.location.hoseType);
    this.form.controls['connectionType'].setValue(this.location.connectionType);
    this.form.controls['notes'].setValue(this.location.notes);
    this.selectedBases = this.location.basesList ? this.location.basesList.slice() : [];
    this.availableBases = this.bases ? this.bases.slice() : [];
    this.availableBases = this.availableBases.filter(available => {
      if (-1 === this.selectedBases.findIndex(selected => selected.id === available.id)) {
        return available;
      }
    });
    this.initErrors();
  }

  private createLocation() {
    return {
      id: this.form.controls['id'].value,
      fid: this.location.fid,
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
  }

  public submitForm() {
    this.initErrors();
    if (this.form.valid &&
      this.selectedBases.length > 0
    ) {
      const params = this.createLocation();
      this.locationService.update(params).subscribe(
        location => this.returnToLocations(location),
        error => !error?.notified && this.toastr.error('Location has not been updated')
      );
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
    }
  }

  private returnToLocations(location: Location) {
    this.toastr.success('Location ' + location.fid + ' has successfuly been updated.');
    this.browserLocation.back();
  }

  cancel() {
    this.browserLocation.back();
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
