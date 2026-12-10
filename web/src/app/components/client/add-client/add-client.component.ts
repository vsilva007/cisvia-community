import {Component, OnInit} from '@angular/core';
import {UntypedFormBuilder, UntypedFormGroup, Validators} from '@angular/forms';
import {ClientService} from '../../../services/client.service';
import {AuthorizationService} from '../../../services/authorization.service';
import {ActivatedRoute, Router} from '@angular/router';
import {Client} from '../../../model/client.model';
import {ToastrService} from 'ngx-toastr';
import {Location as BrowserLocation} from '@angular/common';
import {ConstantService} from '../../../services/constant.service';
import {forkJoin} from 'rxjs';
import {Constant} from '../../../model/constant.model';
import {MatDialog} from '@angular/material/dialog';
import {MatStepper} from '@angular/material/stepper';
import {Location} from '../../../model/location.model';
import {TranslateService} from '@ngx-translate/core';
import {CommonUtils} from '../../../common/common.utils';

@Component({
  standalone: false,
  selector: 'app-add-client',
  templateUrl: './add-client.component.html',
  styleUrls: ['./add-client.component.css']
})
export class AddClientComponent implements OnInit {

  public form: UntypedFormGroup;
  public serverError: any;
  public errors = {
    name: {error: false, errorTag: ''},
    type: {error: false, errorTag: ''},
    cif: {error: false, errorTag: ''},
    clientCode: {error: false, errorTag: ''},
  };

  clientTypes: Constant[] = [];
  numOfLocations: number[] = [];
  createdClient: Client;

  loading = true;

  constructor(
    private translate: TranslateService,
    private toastr: ToastrService,
    private route: ActivatedRoute,
    private router: Router,
    private dialog: MatDialog,
    private location: BrowserLocation,
    private authorizationService: AuthorizationService,
    private formBuilder: UntypedFormBuilder,
    private clientService: ClientService,
    private constantService: ConstantService
  ) {
    this.loading = true;
    this.translate.setDefaultLang(this.authorizationService.getLanguage());
    this.numOfLocations.push(this.numOfLocations.length + 1);
  }

  ngOnInit() {
    this.form = this.formBuilder.group({
      name: ['', Validators.required],
      type: ['', Validators.required],
      cif: ['', Validators.required],
      clientCode: ['', Validators.required],
    });
    forkJoin(
      this.constantService.get<Constant>('clientType'),
    ).subscribe(data => {
      this.clientTypes = data[0],
        this.loading = false;
    });
  }

  resetForm() {
    this.form.controls['name'].setValue('');
    this.form.controls['type'].setValue('');
    this.form.controls['cif'].setValue('');
    this.form.controls['clientCode'].setValue('');
    this.errors = {
      name: {error: false, errorTag: ''},
      type: {error: false, errorTag: ''},
      cif: {error: false, errorTag: ''},
      clientCode: {error: false, errorTag: ''},
    };
  }

  public submitForm() {
    this.clientService.add(this.createdClient).subscribe(
      client => {
        this.returnToClients(client);
      },
      error => {
        if (error.code) {
          const value: string = error.code === 651 ? this.createdClient.cif : this.createdClient.clientCode;
          this.toastr.error(CommonUtils.getTranslation(this.translate, 'ERROR_' + error.code, {value1: value}));
        } else {
          this.toastr.error('Client has not been created');
        }
      }
    );
  }

  private createClient() {
    const params = {
      name: this.form.controls['name'].value,
      type: this.form.controls['type'].value,
      cif: this.form.controls['cif'].value,
      clientCode: this.form.controls['clientCode'].value
    };
    return params;
  }

  private validateForm(): boolean {
    this.errors = {
      name: {error: false, errorTag: ''},
      type: {error: false, errorTag: ''},
      cif: {error: false, errorTag: ''},
      clientCode: {error: false, errorTag: ''},
    };
    if (this.form.valid) {
      return true;
    } else {
      if (!this.form.controls['name'].valid) {
        this.errors.name = {error: true, errorTag: 'FIELD_REQUIRED'};
      }
      if (!this.form.controls['type'].valid) {
        this.errors.type = {error: true, errorTag: 'FIELD_REQUIRED'};
      }
      if (!this.form.controls['cif'].valid) {
        this.errors.cif = {error: true, errorTag: 'FIELD_REQUIRED'};
      }
      if (!this.form.controls['clientCode'].valid) {
        this.errors.clientCode = {error: true, errorTag: 'FIELD_REQUIRED'};
      }
      return false;
    }
  }

  private returnToClients(client: Client) {
    this.toastr.success('Client ' + client.fid + ' has successfuly been created.');
    this.router.navigate(['/clients']);
  }

  cancel() {
    this.location.back();
  }

  remove(stepper: MatStepper) {
    stepper.previous();
    this.numOfLocations.pop();
  }

  revalidateField(field: string) {
    this.errors[field] = {error: true, errorTag: ''};
  }

  validateAndCreateClient(stepper: MatStepper) {
    if (this.validateForm()) {
      const params = this.createClient();
      this.clientService.validateCif('new', params.cif).subscribe(
        result => {
          this.createdClient = new Client(
            undefined,
            undefined,
            params.name,
            params.type,
            params.clientCode,
            params.cif,
            []
          );
          stepper.next();
        },
        error => {
          if (error.code) {
            this.toastr.error(CommonUtils.getTranslation(this.translate, 'ERROR_' + error.code, {value1: params.cif}));
            this.errors.cif = {error: true, errorTag: 'CIF_EXISTS'};
          } else {
            this.toastr.error('Error validating client, please try again');
          }
        }
      );
    }
  }

  validateAndCreateLocation(stepper: MatStepper, location: any, submit: boolean = false) {
    if (location.validateForm()) {
      const params = location.createLocation();
      this.createdClient.locations.push(
        new Location(
          undefined,
          undefined,
          params.name,
          params.address,
          params.latitude,
          params.longitude,
          params.contactName,
          params.contactPhone,
          params.hoseType,
          params.connectionType,
          params.notes,
          params.basesList
        )
      );

      if (submit) {
        this.submitForm();
      } else {
        this.addAnotherLocation(stepper);
      }
    }
  }

  addAnotherLocation(stepper: MatStepper) {
    this.numOfLocations.push(this.numOfLocations.length + 1);
    setTimeout(function () {
      stepper.next();
    }, 300);
  }
}
