import {Component, Inject, OnInit} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog';
import {MatSelectChange} from '@angular/material/select';
import {AttachTerminalComponent} from '../attach-terminal/attach-terminal.component';
import {Constants} from '../../common/constants';
import {UntypedFormBuilder, UntypedFormGroup, Validators} from '@angular/forms';
import {TranslateService} from '@ngx-translate/core';
import {AuthorizationService} from '../../services/authorization.service';
import {User} from '../../model/user.model';
import {CommonUtils} from '../../common/common.utils';

@Component({
  standalone: false,
  selector: 'app-bulk-editor',
  templateUrl: './bulk-editor.component.html',
  styleUrls: ['./bulk-editor.component.css']
})
export class BulkEditorComponent implements OnInit {

  constants = Constants;
  public user: User;

  attributes: string[] = [];
  selectedAttribute: string;
  public form: UntypedFormGroup;
  public serverError: any;
  public errors = {
    attribute: {error: false, errorTag: ''},
    value: {error: false, errorTag: ''}
  };
  minDate: any;

  constructor(
    private translate: TranslateService,
    private dialogRef: MatDialogRef<AttachTerminalComponent>,
    @Inject(MAT_DIALOG_DATA) data,
    private formBuilder: UntypedFormBuilder,
    private authorizationService: AuthorizationService,
  ) {
    this.translate.setDefaultLang(this.authorizationService.getLanguage());
    this.attributes = data.attributes;
  }

  ngOnInit() {
    this.user = this.authorizationService.getCurrentUser();
    this.form = this.formBuilder.group({
      attribute: ['', Validators.required],
      value: ['', Validators.required]
    });
  }

  private initErrors() {
    this.errors = {
      attribute: {error: false, errorTag: ''},
      value: {error: false, errorTag: ''}
    };
  }

  revalidateField(field: string) {
    this.errors[field] = {error: true, errorTag: ''};
  }

  confirm() {
    this.initErrors();
    if (this.form.valid) {

      let value: any;
      if (this.selectedAttribute.toLowerCase().includes('date')) {
        value = CommonUtils.dateToTimestampWithNoSecondsNandMillis(this.form.controls['value'].value);
      } else {
        value = this.form.controls['value'].value;
      }

      this.dialogRef.close(
        {
          attribute: this.selectedAttribute,
          value: value
        }
      );
    } else {
      if (!this.form.controls['attribute'].valid) {
        this.errors.attribute = {error: true, errorTag: 'FIELD_REQUIRED'};
      }
      if (!this.form.controls['value'].valid) {
        this.errors.value = {error: true, errorTag: 'FIELD_REQUIRED'};
      }
    }
  }

  cancel() {
    this.dialogRef.close(undefined);
  }

  resetForm() {
    this.form.controls['attribute'].setValue('');
    this.form.controls['value'].setValue('');
    this.selectedAttribute = undefined;
    this.initErrors();
  }

  setSelectedAttribute(event: MatSelectChange) {
    if (event && event.value) {
      this.selectedAttribute = event.value;
    }
  }

  setMinDate() {
    this.minDate = new Date();
  }
}
