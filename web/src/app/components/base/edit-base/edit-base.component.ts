import {LocationPickerService} from '../../../services/location-picker.service';
import {Component, OnInit} from '@angular/core';
import {UntypedFormBuilder, UntypedFormGroup, Validators} from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';
import {Location as BrowserLocation} from '@angular/common';
import {Base} from '../../../model/base.model';
import {AuthorizationService} from '../../../services/authorization.service';
import {TranslateService} from '@ngx-translate/core';
import {ToastrService} from 'ngx-toastr';
import {forkJoin} from 'rxjs';
import {BaseService} from '../../../services/base.service';

@Component({
  standalone: false,
  selector: 'app-edit-base',
  templateUrl: './edit-base.component.html',
  styleUrls: ['./edit-base.component.css']
})
export class EditBaseComponent implements OnInit {

  public form: UntypedFormGroup;
  public serverError: any;
  public errors = {
    name: {error: false, errorTag: ''},
    latitude: {error: false, errorTag: ''},
    longitude: {error: false, errorTag: ''},
  };

  loading: boolean = true;

  base: Base;

  constructor(
    private locationPicker: LocationPickerService,
    private translate: TranslateService,
    private toastr: ToastrService,
    private route: ActivatedRoute,
    private router: Router,
    private location: BrowserLocation,
    private authorizationService: AuthorizationService,
    private formBuilder: UntypedFormBuilder,
    private baseService: BaseService,
  ) {
    this.loading = false;
    this.translate.setDefaultLang(this.authorizationService.getLanguage());
  }

  ngOnInit() {
    this.form = this.formBuilder.group({
      name: ['', Validators.required],
      latitude: ['', Validators.required],
      longitude: ['', Validators.required],
    });
    this.route.params.subscribe(
      params => {
        forkJoin(
          this.baseService.getById({id: params['id']}),
        ).subscribe(data => {
          this.base = data[0],
            this.loading = false;
          this.resetForm();
        });
      });
  }

  resetForm() {
    this.form.controls['name'].setValue(this.base.name);
    this.form.controls['latitude'].setValue(this.base.latitude);
    this.form.controls['longitude'].setValue(this.base.longitude);
    this.initErrors();
  }

  public submitForm() {
    this.initErrors();
    if (this.form.valid) {
      this.baseService.update(this.createBase()).subscribe(
        base => this.returnToBases(base),
        error => !error?.notified && this.toastr.error('Base has not been updated')
      );
    } else {
      if (!this.form.controls['name'].valid) {
        this.errors.name = {error: true, errorTag: 'FIELD_REQUIRED'};
      }
      if (!this.form.controls['latitude'].valid) {
        this.errors.latitude = {error: true, errorTag: 'FIELD_REQUIRED'};
      }
      if (!this.form.controls['longitude'].valid) {
        this.errors.longitude = {error: true, errorTag: 'FIELD_REQUIRED'};
      }
    }
  }

  private initErrors() {
    this.errors = {
      name: {error: false, errorTag: ''},
      latitude: {error: false, errorTag: ''},
      longitude: {error: false, errorTag: ''}
    };
  }

  private returnToBases(base: Base) {
    this.toastr.success('Base ' + base.fid + ' has successfuly been updated.');
    this.router.navigate(['/bases']);
  }

  cancel() {
    this.location.back();
  }

  revalidateField(field: string) {
    this.errors[field] = {error: true, errorTag: ''};
  }

  private createBase() {
    return {
      id: this.base.id,
      fid: this.base.fid,
      name: this.form.controls['name'].value,
      latitude: this.form.controls['latitude'].value,
      longitude: this.form.controls['longitude'].value,
    };
  }

  searchLocation() { this.locationPicker.select(this.form, this.errors); }
}
