import {Component, OnInit} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {UntypedFormBuilder, UntypedFormGroup, Validators} from '@angular/forms';
import {ToastrService} from 'ngx-toastr';
import {Location as BrowserLocation} from '@angular/common';
import {AuthorizationService} from '../../../services/authorization.service';
import {Cae} from '../../../model/cae.model';
import {CaeService} from '../../../services/cae.service';
import {TranslateService} from '@ngx-translate/core';

@Component({
  standalone: false,
  selector: 'app-add-cae',
  templateUrl: './add-cae.component.html',
  styleUrls: ['./add-cae.component.css']
})
export class AddCaeComponent implements OnInit {

  public form: UntypedFormGroup;
  public serverError: any;
  public errors = {
    num: {error: false, errorTag: ''},
    name: {error: false, errorTag: ''}
  };

  loading = true;

  constructor(
    private translate: TranslateService,
    private toastr: ToastrService,
    private route: ActivatedRoute,
    private router: Router,
    private location: BrowserLocation,
    private authorizationService: AuthorizationService,
    private formBuilder: UntypedFormBuilder,
    private caeService: CaeService
  ) {
    this.loading = true;
    this.translate.setDefaultLang(this.authorizationService.getLanguage());
  }

  ngOnInit() {
    this.form = this.formBuilder.group({
      num: ['', Validators.required],
      name: ['', Validators.required]
    });
    this.loading = false;
  }

  resetForm() {
    this.form.controls['num'].setValue('');
    this.form.controls['name'].setValue('');
    this.initErrors();
  }

  public submitForm() {
    this.initErrors();
    if (this.form.valid) {
      this.caeService.add(this.createCae()).subscribe(
        cae => this.returnToCaes(cae),
        error => !error?.notified && this.toastr.error('Cae has not been created')
      );
    } else {
      if (!this.form.controls['num'].valid) {
        this.errors.num = {error: true, errorTag: 'FIELD_REQUIRED'};
      }
      if (!this.form.controls['name'].valid) {
        this.errors.name = {error: true, errorTag: 'FIELD_REQUIRED'};
      }
    }
  }

  private initErrors() {
    this.errors = {
      num: {error: false, errorTag: ''},
      name: {error: false, errorTag: ''}
    };
  }

  private returnToCaes(cae: Cae) {
    this.toastr.success('Cae ' + cae.fid + ' has successfuly been created.');
    this.router.navigate(['/caes']);
  }

  cancel() {
    this.location.back();
  }

  revalidateField(field: string) {
    this.errors[field] = {error: true, errorTag: ''};
  }

  private createCae() {
    return {
      id: undefined,
      fid: undefined,
      num: this.form.controls['num'].value,
      name: this.form.controls['name'].value
    };
  }
}
