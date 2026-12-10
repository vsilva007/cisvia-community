import {Component, OnInit} from '@angular/core';
import {UntypedFormBuilder, UntypedFormGroup, Validators} from '@angular/forms';
import {Location} from '@angular/common';
import {AuthorizationService} from '../../../services/authorization.service';
import {ToastrService} from 'ngx-toastr';
import {ActivatedRoute, Router} from '@angular/router';
import {UserService} from '../../../services/user.service';
import {User} from '../../../model/user.model';
import {RoleService} from '../../../services/role.service';
import {Role} from '../../../model/role.model';
import {TranslateService} from '@ngx-translate/core';
import {BaseService} from '../../../services/base.service';
import {forkJoin} from 'rxjs';
import {Base} from '../../../model/base.model';
import {CommonUtils} from '../../../common/common.utils';
import {ProfilePhotoUtils} from '../../../common/profile-photo.utils';

@Component({
  standalone: false,
  selector: 'app-add-user',
  templateUrl: './add-user.component.html',
  styleUrls: ['./add-user.component.css']
})
export class AddUserComponent implements OnInit {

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

  roles: Role[];
  bases: Base[];
  availableBases: Base[] = [];
  selectedBases: Base[] = [];

  loading = true;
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
    this.loading = true;
    this.translate.setDefaultLang(this.authorizationService.getLanguage());
  }

  ngOnInit() {
    this.form = this.formBuilder.group({
      name: ['', Validators.required],
      surname: ['', Validators.required],
      login: ['', Validators.required],
      password: ['', [Validators.minLength(12), Validators.maxLength(1024), Validators.required]],
      password2: ['', Validators.required],
      role: ['', Validators.required],
      active: [true, Validators.required]
    });
    forkJoin(
      this.roleService.get(),
      this.baseService.get()
    )
      .subscribe(data => {
        this.roles = data[0];
        this.bases = data[1];
        this.availableBases = this.bases.slice();
        this.loading = false;
      });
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
    this.form.controls['name'].setValue('');
    this.form.controls['surname'].setValue('');
    this.form.controls['login'].setValue('');
    this.form.controls['password'].setValue('');
    this.form.controls['password2'].setValue('');
    this.form.controls['role'].setValue('');
    this.form.controls['active'].setValue(true);
    this.availableBases = this.bases.slice();
    this.selectedBases = [];
    this.initErrors();
  }

  public submitForm() {
    this.initErrors();
    if (this.form.valid &&
      this.passwordStrength === 100 &&
      (this.form.controls['password'].value === this.form.controls['password2'].value)
    ) {
      const params = {
        name: this.form.controls['name'].value,
        surname: this.form.controls['surname'].value,
        login: this.form.controls['login'].value,
        password: this.form.controls['password'].value,
        role: {id: this.form.controls['role'].value},
        basesList: this.selectedBases,
        active: this.form.controls['active'].value
        ,photo: this.photo
      };
      this.userService.add(params).subscribe(
        user => this.returnToUsers(user),
        error => !error?.notified && this.toastr.error('User has not been created')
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
      if (this.passwordStrength < 100) {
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
    this.toastr.success('User ' + user.fid + ' has successfuly been created.');
    this.router.navigate(['/users']);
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
