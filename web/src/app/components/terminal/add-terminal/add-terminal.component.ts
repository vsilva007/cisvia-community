import {LocationPickerService} from '../../../services/location-picker.service';
import {Component, Inject, Input, OnInit, Optional} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {UntypedFormBuilder, UntypedFormGroup, Validators} from '@angular/forms';
import {ToastrService} from 'ngx-toastr';
import {Location as BrowserLocation} from '@angular/common';
import {AuthorizationService} from '../../../services/authorization.service';
import {Terminal} from '../../../model/terminal.model';
import {TerminalService} from '../../../services/terminal.service';
import {MAT_DIALOG_DATA, MatDialog, MatDialogConfig, MatDialogRef} from '@angular/material/dialog';
import {TranslateService} from '@ngx-translate/core';

@Component({
  standalone: false,
  selector: 'app-add-terminal',
  templateUrl: './add-terminal.component.html',
  styleUrls: ['./add-terminal.component.css']
})
export class AddTerminalComponent implements OnInit {

  @Input() showDefaultButtons = true;
  public form: UntypedFormGroup;
  public serverError: any;
  public errors = {
    name: {error: false, errorTag: ''}
  };

  loading = true;
  isPopup = false;

  constructor(
    private locationPicker: LocationPickerService,
    private translate: TranslateService,
    @Optional() private dialogRef: MatDialogRef<AddTerminalComponent>,
    @Optional() @Inject(MAT_DIALOG_DATA) data,
    private toastr: ToastrService,
    private route: ActivatedRoute,
    private router: Router,
    private dialog: MatDialog,
    private location: BrowserLocation,
    private authorizationService: AuthorizationService,
    private formBuilder: UntypedFormBuilder,
    private terminalService: TerminalService,
  ) {
    this.loading = true;
    this.translate.setDefaultLang(this.authorizationService.getLanguage());
    if (data?.popup) {
      this.isPopup = true;
      this.showDefaultButtons = false;
    }
  }

  ngOnInit() {
    this.form = this.formBuilder.group({
      name: ['', Validators.required],
      address: [{value: '', disabled: true}],
      latitude: [{value: '', disabled: true}],
      longitude: [{value: '', disabled: true}],
      propagateClientCode: ['']
    });
    this.loading = false;
  }

  resetForm() {
    this.form.controls['name'].setValue('');
    this.form.controls['address'].setValue('');
    this.form.controls['latitude'].setValue('');
    this.form.controls['longitude'].setValue('');
    this.form.controls['propagateClientCode'].setValue('');
    this.errors = {
      name: {error: false, errorTag: ''}
    };
  }

  public submitForm() {
    this.errors = {
      name: {error: false, errorTag: ''},
    };
    if (this.validateForm()) {
      this.terminalService.add(this.createTerminal()).subscribe(
        terminal => this.returnToTerminals(terminal),
        error => !error?.notified && this.toastr.error('Terminal has not been created')
      );
    }
  }

  private createTerminal() {
    const terminal = {
      name: this.form.controls['name'].value,
      address: this.form.controls['address'].value,
      latitude: this.form.controls['latitude'].value,
      longitude: this.form.controls['longitude'].value,
      propagateClientCode: this.form.controls['propagateClientCode'].value
    };
    return terminal;
  }

  private validateForm(): boolean {
    if (this.form.valid) {
      return true;
    } else {
      if (!this.form.controls['name'].valid) {
        this.errors.name = {error: true, errorTag: 'FIELD_REQUIRED'};
      }
      return false;
    }
  }

  private returnToTerminals(terminal: Terminal) {
    this.toastr.success('Terminal ' + terminal.fid + ' has successfuly been created.');
    this.router.navigate(['/terminals']);
  }

  cancel() {
    this.location.back();
  }

  close() {
    this.dialogRef.close();
  }

  confirm() {
    if (this.validateForm()) {
      this.dialogRef.close(this.createTerminal());
    }
  }

  revalidateField(field: string) {
    this.errors[field] = {error: true, errorTag: ''};
  }

  searchLocation() {
    this.locationPicker.select(this.form, this.errors);
  }

}
