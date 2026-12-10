import {LocationPickerService} from '../../../services/location-picker.service';
import {Component, OnInit} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {Terminal} from '../../../model/terminal.model';
import {UntypedFormBuilder, UntypedFormGroup, Validators} from '@angular/forms';
import {ToastrService} from 'ngx-toastr';
import {Location as BrowserLocation} from '@angular/common';
import {TerminalService} from '../../../services/terminal.service';
import {AuthorizationService} from '../../../services/authorization.service';
import {MatDialog, MatDialogConfig} from '@angular/material/dialog';
import {TranslateService} from '@ngx-translate/core';

@Component({
  standalone: false,
  selector: 'app-edit-terminal',
  templateUrl: './edit-terminal.component.html',
  styleUrls: ['./edit-terminal.component.css']
})
export class EditTerminalComponent implements OnInit {

  public form: UntypedFormGroup;
  public serverError: any;
  public errors = {
    name: {error: false, errorTag: ''}
  };

  public terminal: Terminal;

  loading: boolean = true;

  constructor(
    private locationPicker: LocationPickerService,
    private translate: TranslateService,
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
  }

  ngOnInit() {
    this.form = this.formBuilder.group({
      id: ['', Validators.required],
      name: ['', Validators.required],
      address: [{value: '', disabled: true}],
      latitude: [{value: '', disabled: true}],
      longitude: [{value: '', disabled: true}],
      propagateClientCode: ['']
    });
    this.route.params.subscribe(
      params => {
        this.terminalService.getById({id: params['id']}).subscribe(terminal => {
          this.terminal = terminal,
            this.loading = false;
          this.resetForm();
        });
      });
  }

  resetForm() {
    this.form.controls['id'].setValue(this.terminal.id);
    this.form.controls['name'].setValue(this.terminal.name);
    this.form.controls['address'].setValue(this.terminal.address);
    this.form.controls['latitude'].setValue(this.terminal.latitude);
    this.form.controls['longitude'].setValue(this.terminal.longitude);
    this.form.controls['propagateClientCode'].setValue(this.terminal.propagateClientCode);
    this.errors = {
      name: {error: false, errorTag: ''}
    };
  }

  public submitForm() {
    this.errors = {
      name: {error: false, errorTag: ''}
    };
    if (this.form.valid) {
      this.terminalService.update(this.createTerminal()).subscribe(
        terminal => this.returnToTerminals(terminal),
        error => !error?.notified && this.toastr.error('Terminal has not been updated')
      );
    } else {
      if (!this.form.controls['name'].valid) {
        this.errors.name = {error: true, errorTag: 'FIELD_REQUIRED'};
      }
    }
  }

  private createTerminal() {
    let terminal = {
      id: this.terminal.id,
      fid: this.terminal.fid,
      name: this.form.controls['name'].value,
      address: this.form.controls['address'].value,
      latitude: this.form.controls['latitude'].value,
      longitude: this.form.controls['longitude'].value,
      propagateClientCode: this.form.controls['propagateClientCode'].value
    };
    return terminal;
  }

  private returnToTerminals(terminal: Terminal) {
    this.toastr.success('Terminal ' + terminal.fid + ' has successfuly been updated.');
    this.router.navigate(['/terminals']);
  }

  cancel() {
    this.location.back();
  }

  revalidateField(field: string) {
    this.errors[field] = {error: true, errorTag: ''};
  }

  searchLocation() {
    this.locationPicker.select(this.form, this.errors);
  }

}
