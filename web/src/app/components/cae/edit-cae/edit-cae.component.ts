import {Component, OnInit} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {UntypedFormBuilder, UntypedFormGroup, Validators} from '@angular/forms';
import {ToastrService} from 'ngx-toastr';
import {Location as BrowserLocation} from '@angular/common';
import {AuthorizationService} from '../../../services/authorization.service';
import {Cae} from '../../../model/cae.model';
import {CaeService} from '../../../services/cae.service';
import {forkJoin} from 'rxjs';
import {TranslateService} from '@ngx-translate/core';

@Component({
  standalone: false,
  selector: 'app-edit-cae',
  templateUrl: './edit-cae.component.html',
  styleUrls: ['./edit-cae.component.css']
})
export class EditCaeComponent implements OnInit {

  public form: UntypedFormGroup;
  public serverError: any;
  public errors = {
    num: {error: false, errorTag: ''},
    name: {error: false, errorTag: ''}
  };

  public cae: Cae;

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
      id: ['', Validators.required],
      num: ['', Validators.required],
      name: ['', Validators.required]
    });
    this.route.params.subscribe(
      params => {
        forkJoin(
          this.caeService.getById({id: params['id']}),
        ).subscribe(data => {
          this.cae = data[0];
          this.loading = false;
          this.resetForm();
        });
      });
  }

  resetForm() {
    this.form.controls['id'].setValue(this.cae.id);
    this.form.controls['num'].setValue(this.cae.num);
    this.form.controls['name'].setValue(this.cae.name);
    this.initErrors();
  }

  public submitForm() {
    this.initErrors();
    if (this.form.valid) {
      this.caeService.update(this.createCae()).subscribe(
        cae => this.returnToCaes(cae),
        error => !error?.notified && this.toastr.error('Cae has not been updated')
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
    this.toastr.success('Cae ' + cae.fid + ' has successfuly been updated.');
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
      id: this.form.controls['id'].value,
      fid: this.cae.fid,
      num: this.form.controls['num'].value,
      name: this.form.controls['name'].value
    };
  }

}
