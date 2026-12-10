import {Component, OnInit} from '@angular/core';
import {Role} from '../../../model/role.model';
import {PermissionService} from '../../../services/permission.service';
import {Permission} from '../../../model/permission.model';
import {UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators} from '@angular/forms';
import {map, startWith} from 'rxjs/operators';
import {COMMA, ENTER} from '@angular/cdk/keycodes';
import {MatAutocompleteSelectedEvent} from '@angular/material/autocomplete';
import {MatChipInputEvent} from '@angular/material/chips';
import {Observable} from 'rxjs';
import {Location} from '@angular/common';
import {AuthorizationService} from '../../../services/authorization.service';
import {RoleService} from '../../../services/role.service';
import {ToastrService} from 'ngx-toastr';
import {ActivatedRoute, Router} from '@angular/router';
import {TranslateService} from '@ngx-translate/core';

@Component({
  standalone: false,
  selector: 'app-edit-role',
  templateUrl: './edit-role.component.html',
  styleUrls: ['./edit-role.component.css']
})
export class EditRoleComponent implements OnInit {

  public form: UntypedFormGroup;
  private role: Role;
  public serverError: any;
  public errors = {type: {error: false, errorTag: ''}, permissions: {error: false, errorTag: ''}};

  permissionsCtrl = new UntypedFormControl();
  separatorKeysCodes: number[] = [ENTER, COMMA];
  filteredPermissions: Observable<Permission[]>;
  permissions: Permission[] = [];
  allPermissions: Permission[] = [];
  loading: boolean = true;

  constructor(
    private translate: TranslateService,
    private toastr: ToastrService,
    private route: ActivatedRoute,
    private router: Router,
    private location: Location,
    private authorizationService: AuthorizationService,
    private formBuilder: UntypedFormBuilder,
    private roleService: RoleService,
    private permissionService: PermissionService,
  ) {
    this.loading = true;
    this.translate.setDefaultLang(this.authorizationService.getLanguage());
  }

  ngOnInit() {
    this.form = this.formBuilder.group({
      id: ['', Validators.required],
      type: ['', Validators.required]
    });

    this.permissionService.get('permission').subscribe(permissions => {
      this.allPermissions = permissions.sort((a, b) => {
        return b.updated - a.updated;
      });
      this.filteredPermissions = this.permissionsCtrl.valueChanges.pipe(
        startWith(null),
        map((permission: string | null) => permission ? this._filter(permission) : this.allPermissions.slice()));

    });
    this.route.params.subscribe(
      params => {
        this.roleService.getById({id: params['id']}).subscribe(
          role => {
            this.role = role;
            this.resetForm();
            this.loading = false;
          }
        );
      }
    );
  }

  resetForm() {
    this.form.controls['id'].setValue(this.role.id);
    this.form.controls['type'].setValue(this.role.type);
    this.permissions = this.role.permissions.sort((a, b) => {
      return b.updated - a.updated;
    });
    this.errors = {type: {error: false, errorTag: ''}, permissions: {error: false, errorTag: ''}};
  }

  public submitForm() {
    this.errors = {type: {error: false, errorTag: ''}, permissions: {error: false, errorTag: ''}};
    if (this.form.valid && this.permissions.length > 0) {
      let params = {
        id: this.form.controls['id'].value,
        fid: this.role.fid,
        type: this.form.controls['type'].value,
        permissions: this.permissions
      };
      this.roleService.update(params).subscribe(
        role => this.returnToRoles(role),
        error => !error?.notified && this.toastr.error('Role has not been created')
      );
    } else {
      if (!this.form.controls['type'].valid) {
        this.errors.type = {error: true, errorTag: 'FIELD_REQUIRED'};
      }
      if (this.permissions.length == 0) {
        this.errors.permissions = {error: true, errorTag: 'FIELD_REQUIRED'};
      }
    }
  }

  private returnToRoles(role: Role) {
    this.toastr.success('Role ' + role.fid + ' has successfuly been created.');
    this.router.navigate(['/roles']);
  }

  cancel() {
    this.location.back();
  }

  add(event: MatChipInputEvent): void {
    const input = event.input;
    const value = event.value;
    if (this.isAlreadyAdded(value.trim())) {
      return;
    }

    // Add our permission
    if ((value || '').trim()) {
      let permission: Permission = this.allPermissions.find(permission => permission.name === value.trim());
      if (permission) {
        this.permissions.push(permission);
      }
    }

    this.resetTheInputValue(input);
  }

  private resetTheInputValue(input) {
    if (input) {
      input.value = '';
    }

    this.permissionsCtrl.setValue('');
  }

  remove(permission: Permission): void {
    const index = this.permissions.indexOf(permission);

    if (index >= 0) {
      this.permissions.splice(index, 1);
    }
  }

  selected(event: MatAutocompleteSelectedEvent): void {
    if (!this.isAlreadyAdded(event.option.value)) {
      this.permissions.push(this.allPermissions.find(permission => permission.name === event.option.value));
    }
    this.permissionsCtrl.setValue('');
  }

  private isAlreadyAdded(value: string): boolean {
    return this.permissions.indexOf(this.permissions.find(permission => permission.name === value)) !== -1;
  }

  private _filter(value: string): Permission[] {
    const filterValue = value.toLowerCase();
    return this.allPermissions.filter(permission => permission.name.toLowerCase().indexOf(filterValue) >= 0);
  }

  revalidateField(field: string) {
    this.errors[field] = {error: true, errorTag: ''}
  }
}
