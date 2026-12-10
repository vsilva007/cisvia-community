import {Component, OnInit} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators} from '@angular/forms';
import {ToastrService} from 'ngx-toastr';
import {Location} from '@angular/common';
import {AuthorizationService} from '../../../services/authorization.service';
import {Role} from '../../../model/role.model';
import {RoleService} from '../../../services/role.service';
import {COMMA, ENTER} from '@angular/cdk/keycodes';
import {Observable} from 'rxjs';
import {MatAutocompleteSelectedEvent} from '@angular/material/autocomplete';
import {MatChipInputEvent} from '@angular/material/chips';
import {map, startWith} from 'rxjs/operators';
import {PermissionService} from '../../../services/permission.service';
import {Permission} from '../../../model/permission.model';
import {TranslateService} from '@ngx-translate/core';

@Component({
  standalone: false,
  selector: 'app-add-role',
  templateUrl: './add-role.component.html',
  styleUrls: ['./add-role.component.css']
})
export class AddRoleComponent implements OnInit {

  public form: UntypedFormGroup;
  public serverError: any;
  public errors = {type: {error: false, errorTag: ''}, permissions: {error: false, errorTag: ''}};

  permissionsCtrl = new UntypedFormControl();
  separatorKeysCodes: number[] = [ENTER, COMMA];
  filteredPermissions: Observable<Permission[]>;
  permissions: Permission[] = [];
  allPermissions: Permission[] = [];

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
    this.translate.setDefaultLang(this.authorizationService.getLanguage());
  }

  ngOnInit() {
    this.form = this.formBuilder.group({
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
  }

  resetForm() {
    this.form.controls['type'].setValue('');
    this.permissions = [];
    this.errors = {type: {error: false, errorTag: ''}, permissions: {error: false, errorTag: ''}};
  }

  public submitForm() {
    this.errors = {type: {error: false, errorTag: ''}, permissions: {error: false, errorTag: ''}};
    if (this.form.valid && this.permissions.length > 0) {
      const params = {
        type: this.form.controls['type'].value,
        permissions: this.permissions
      };
      this.roleService.add(params).subscribe(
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
      const permission: Permission = this.allPermissions.find(permission => permission.name === value.trim());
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
    this.errors[field] = {error: true, errorTag: ''};
  }

}
