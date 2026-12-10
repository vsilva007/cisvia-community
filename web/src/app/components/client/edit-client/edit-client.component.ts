import {Component, OnInit, ViewEncapsulation} from '@angular/core';
import {UntypedFormBuilder, UntypedFormGroup, Validators} from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';
import {ClientService} from '../../../services/client.service';
import {AuthorizationService} from '../../../services/authorization.service';
import {ToastrService} from 'ngx-toastr';
import {Client} from '../../../model/client.model';
import {Location as BrowserLocation} from '@angular/common';
import {forkJoin} from 'rxjs';
import {ConstantService} from '../../../services/constant.service';
import {MatDialog, MatDialogConfig} from '@angular/material/dialog';
import {Constant} from '../../../model/constant.model';
import {Location} from '../../../model/location.model';
import {ViewLocationComponent} from '../../location/location/view-location/view-location.component';
import {AddLocationComponent} from '../../location/location/add-location/add-location.component';
import {CommonUtils} from '../../../common/common.utils';
import {Constants} from '../../../common/constants';
import {User} from '../../../model/user.model';
import {TranslateService} from '@ngx-translate/core';

@Component({
  standalone: false,
  selector: 'app-edit-client',
  templateUrl: './edit-client.component.html',
  styleUrls: ['./edit-client.component.css'],
  encapsulation: ViewEncapsulation.None
})
export class EditClientComponent implements OnInit {

  hasPermission = CommonUtils.hasPermission;
  constants = Constants;
  public user: User;

  public form: UntypedFormGroup;
  public serverError: any;
  public errors = {
    name: {error: false, errorTag: ''},
    type: {error: false, errorTag: ''},
    cif: {error: false, errorTag: ''},
    clientCode: {error: false, errorTag: ''},
  };

  clientTypes: Constant[] = [];
  locations: Location[] = [];
  client: Client;

  loading: boolean = true;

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
    private constantService: ConstantService,
  ) {
    this.loading = true;
    this.translate.setDefaultLang(this.authorizationService.getLanguage());
  }

  ngOnInit() {
    this.user = this.authorizationService.getCurrentUser();
    this.form = this.formBuilder.group({
      id: ['', Validators.required],
      name: ['', Validators.required],
      type: ['', Validators.required],
      cif: ['', Validators.required],
      clientCode: ['', Validators.required],
    });
    this.route.params.subscribe(
      params => {
        forkJoin(
          this.clientService.getById({id: params['id']}),
          this.constantService.get<Constant>('clientType'),
        ).subscribe(data => {
          this.client = data[0],
            this.clientTypes = data[1],
            this.locations = this.client.locations.slice().sort((a, b) => {
              return b.updated - a.updated;
            }),
            this.loading = false;
          this.resetForm();
        });
      });
  }

  resetForm() {
    this.form.controls['id'].setValue(this.client.id);
    this.form.controls['name'].setValue(this.client.name);
    this.form.controls['type'].setValue(this.client.type);
    this.form.controls['cif'].setValue(this.client.cif);
    this.form.controls['clientCode'].setValue(this.client.clientCode);
    this.locations = this.client.locations.slice().sort((a, b) => {
      return b.updated - a.updated;
    });
    this.errors = {
      name: {error: false, errorTag: ''},
      type: {error: false, errorTag: ''},
      cif: {error: false, errorTag: ''},
      clientCode: {error: false, errorTag: ''},
    };
  }

  public submitForm() {
    this.errors = {
      name: {error: false, errorTag: ''},
      type: {error: false, errorTag: ''},
      cif: {error: false, errorTag: ''},
      clientCode: {error: false, errorTag: ''},
    };
    if (this.form.valid) {
      const params = {
        id: this.form.controls['id'].value,
        fid: this.client.fid,
        name: this.form.controls['name'].value,
        type: this.form.controls['type'].value,
        cif: this.form.controls['cif'].value,
        clientCode: this.form.controls['clientCode'].value,
        locations: this.locations
      };
      this.clientService.update(params).subscribe(
        client => this.returnToClients(client),
        error => {
          if (error.code) {
            this.toastr.error(CommonUtils.getTranslation(this.translate, 'ERROR_' + error.code, {value1: params.cif}));
          } else {
            this.toastr.error('Client has not been updated');
          }
        }
      );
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
    }
  }

  private returnToClients(client: Client) {
    this.toastr.success('Client ' + client.fid + ' has successfuly been updated.');
    this.router.navigate(['/clients']);
  }

  cancel() {
    this.location.back();
  }

  revalidateField(field: string) {
    this.errors[field] = {error: true, errorTag: ''};
  }

  addLocation() {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.disableClose = false;
    dialogConfig.autoFocus = true;
    dialogConfig.width = '85em';
    dialogConfig.maxHeight = '65em';
    dialogConfig.data = {
      popup: true,
    };

    const reference = this.dialog.open(AddLocationComponent, dialogConfig);

    reference.afterClosed().subscribe(
      params => {
        if (params) {
          this.locations.push(
            new Location(
              undefined,
              '',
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
        }
      }
    );
  }

  removeLocation(location: Location) {
    const i: number = this.locations.findIndex(loc => loc.id === location.id && loc.name === location.name);
    this.locations.splice(i, 1);
  }

  showLocationInformation(location: Location) {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.disableClose = false;
    dialogConfig.autoFocus = true;
    dialogConfig.width = '85em';
    dialogConfig.data = {
      locationId: location.id,
    };

    this.dialog.open(ViewLocationComponent, dialogConfig);
  }

}
