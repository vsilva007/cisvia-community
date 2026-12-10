import {Component, OnInit} from '@angular/core';
import {Role} from '../../../model/role.model';
import {RoleService} from '../../../services/role.service';
import {UntypedFormBuilder, UntypedFormGroup, Validators} from '@angular/forms';
import {UserService} from '../../../services/user.service';
import {ToastrService} from 'ngx-toastr';
import {ActivatedRoute, Router} from '@angular/router';
import {User} from '../../../model/user.model';
import {Location} from '@angular/common';
import {AuthorizationService} from '../../../services/authorization.service';
import {forkJoin} from 'rxjs';
import {TranslateService} from '@ngx-translate/core';
import {Base} from '../../../model/base.model';
import {CommonUtils} from '../../../common/common.utils';
import {ProfilePhotoUtils} from '../../../common/profile-photo.utils';
import {BaseService} from '../../../services/base.service';

@Component({
  standalone: false,
  selector: 'app-edit-user',
  templateUrl: './edit-user.component.html',
  styleUrls: ['./edit-user.component.css']
})
export class EditUserComponent implements OnInit {

  public form: UntypedFormGroup;
  public serverError: any;
  public errors = {
    name: {error: false, errorTag: ''},
    surname: {error: false, errorTag: ''},
    login: {error: false, errorTag: ''},
    password: {error: false, errorTag: ''},
    password2: {error: false, errorTag: ''},
    role: {error: false, errorTag: ''},
    active: {error: false, errorTag: ''}
  };
  passwordStrength = 0;
  showPassword = false;
  showPassword2 = false;
  loading = true;

  roles: Role[];
  bases: Base[];
  availableBases: Base[] = [];
  selectedBases: Base[] = [];
  user: User;
  photo: string;

  constructor(
    private translate: TranslateService,
    private toastr: ToastrService,
    private route: ActivatedRoute,
    private router: Router,
    private location: Location,
    private authorizationService: AuthorizationService,
    private formBuilder: UntypedFormBuilder,
    private userService: UserService,
    private roleService: RoleService,
    private baseService: BaseService
  ) {
    this.loading = false;
    this.translate.setDefaultLang(this.authorizationService.getLanguage());
  }

  ngOnInit() {
    this.form = this.formBuilder.group({
      id: ['', Validators.required],
      name: ['', Validators.required],
      surname: ['', Validators.required],
      login: ['', Validators.required],
      password: ['', [Validators.minLength(12), Validators.maxLength(1024)]],
      password2: [''],
      role: ['', Validators.required],
      active: [true, Validators.required],
    });
    this.route.params.subscribe(
      params => {
        forkJoin(
          this.userService.getById({id: params['id']}),
          this.roleService.get(),
          this.baseService.get()
        ).subscribe(data => {
          this.user = data[0];
          this.photo = this.user.photo;
          this.roles = data[1];
          this.bases = data[2];
          this.resetForm();
          this.loading = false;
        });
      }
    );
  }

  private initErrors() {
    this.errors = {
      name: {error: false, errorTag: ''},
      surname: {error: false, errorTag: ''},
      login: {error: false, errorTag: ''},
      password: {error: false, errorTag: ''},
      password2: {error: false, errorTag: ''},
      role: {error: false, errorTag: ''},
      active: {error: false, errorTag: ''}
    };
  }

  resetForm() {
    this.form.controls['id'].setValue(this.user.id);
    this.form.controls['name'].setValue(this.user.name);
    this.form.controls['surname'].setValue(this.user.surname);
    this.form.controls['login'].setValue(this.user.login);
    this.form.controls['password'].setValue('');
    this.form.controls['password2'].setValue('');
    this.form.controls['role'].setValue(this.user.role.id);
    this.form.controls['active'].setValue(this.user.active);
    this.selectedBases = this.user.basesList.slice();
    this.availableBases = this.bases.slice();
    this.availableBases = this.availableBases.filter(available => {
      if (-1 === this.selectedBases.findIndex(selected => selected.id === available.id)) {
        return available;
      }
    });
    this.initErrors();
  }

  public submitForm() {
    this.initErrors();
    if (this.form.valid &&
      (!this.form.controls['password'].value || this.passwordStrength === 100) &&
      (this.form.controls['password'].value === this.form.controls['password2'].value)
    ) {
      const params = {
        id: this.form.controls['id'].value,
        fid: this.user.fid,
        name: this.form.controls['name'].value,
        surname: this.form.controls['surname'].value,
        login: this.form.controls['login'].value,
        password: this.form.controls['password'].value,
        role: {id: this.form.controls['role'].value},
        basesList: this.selectedBases,
        active: this.form.controls['active'].value
        ,photo: this.photo
      };
      this.userService.update(params).subscribe(
        user => this.returnToUsers(user),
        error => !error?.notified && this.toastr.error('User has not been updated')
      );
    } else {
      if (!this.form.controls['name'].valid) {
        this.errors.name = {error: true, errorTag: 'FIELD_REQUIRED'};
      }
      if (!this.form.controls['surname'].valid) {
        this.errors.surname = {error: true, errorTag: 'FIELD_REQUIRED'};
      }
      if (!this.form.controls['login'].valid) {
        this.errors.login = {error: true, errorTag: 'FIELD_REQUIRED'};
      }
      if (!this.form.controls['password'].valid) {
        this.errors.password = {error: true, errorTag: 'PASSWORD_MIN_LENGTH'};
      }
      if (this.form.controls['password'].value && this.passwordStrength < 100) {
        this.errors.password = {error: true, errorTag: 'PASSWORD_STRENGTH_FAILED'};
      }
      if (!this.form.controls['password2'].valid) {
        this.errors.password2 = {error: true, errorTag: 'FIELD_REQUIRED'};
      }
      if (!(this.form.controls['password'].value === this.form.controls['password2'].value)) {
        this.errors.password2 = {error: true, errorTag: 'PASSWORD_MISMATCH'};
      }
      if (!this.form.controls['role'].valid) {
        this.errors.role = {error: true, errorTag: 'FIELD_REQUIRED'};
      }
      if (!this.form.controls['active'].valid) {
        this.errors.active = {error: true, errorTag: 'FIELD_REQUIRED'};
      }
    }
  }

  async onPhotoSelected(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    try { this.photo = await ProfilePhotoUtils.resize(file); }
    catch { this.toastr.error(this.translate.instant('INVALID_PROFILE_PHOTO')); }
  }

  removePhoto() { this.photo = null; }

  private returnToUsers(user: User) {
    this.toastr.success('User ' + user.fid + ' has successfuly been updated.');
    this.location.back();
  }

  cancel() {
    this.location.back();
  }

  onStrengthChanged(strength: number) {
    this.passwordStrength = strength;
  }

  passwordCriteria(): any[] {
    const criteria = [];
    criteria.push(0);
    return criteria;
  }

  revalidateField(field: string) {
    this.errors[field] = {error: true, errorTag: ''};
  }

  revalidateRepeatPassword(field: string) {
    this.revalidateField(field);
    if (this.form.controls['password'].value === this.form.controls['password2'].value) {
      this.errors.password2 = {error: false, errorTag: ''};
    }
  }

  orderAvailableBases() {
    this.availableBases = this.availableBases.sort((a, b) => {
      return CommonUtils.stringAsciiToNumber(a.name) - CommonUtils.stringAsciiToNumber(b.name);
    });
  }

  orderSelectedBases() {
    this.selectedBases = this.selectedBases.sort((a, b) => {
      return CommonUtils.stringAsciiToNumber(a.name) - CommonUtils.stringAsciiToNumber(b.name);
    });
    this.revalidateField('bases');
  }
}
