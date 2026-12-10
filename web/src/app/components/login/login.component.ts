import {MatDialog} from '@angular/material/dialog';
import {DemoTokenLoginComponent} from '../../dialog/demo-token-login/demo-token-login.component';
import {AfterViewChecked, Component, OnDestroy, OnInit, ViewContainerRef, ViewEncapsulation} from '@angular/core';
import {UntypedFormBuilder, UntypedFormGroup, Validators} from '@angular/forms';
import {Router} from '@angular/router';
import {ThemePreloaderService} from '../../services/themePreloader.service';
import {LoginService} from '../../services/login.service';
import {AuthorizationService} from '../../services/authorization.service';
import {SessionFactory} from '../../factories/session.factory';
import {TranslateService} from '@ngx-translate/core';
import {CommonUtils} from '../../common/common.utils';
import {ToastrService} from 'ngx-toastr';
import {format} from 'date-fns-legacy';

@Component({
  standalone: false,
  selector: 'app-login',
  templateUrl: 'login.component.html',
  styleUrls: ['login.component.css'],
  encapsulation: ViewEncapsulation.None
})
export class LoginComponent implements OnInit, OnDestroy, AfterViewChecked {
  showPassword = false;
  demoEnabled = false;
  demoLoading = false;

  public loginUser: UntypedFormGroup;
  public errors: any = {username: {error: false}, password: {error: false}};
  public serverError: any;
  year: string;

  constructor(
    private translate: TranslateService,
    private dialog: MatDialog,
    private toastr: ToastrService, vcr: ViewContainerRef,
    private router: Router,
    private loginService: LoginService,
    private authorizationService: AuthorizationService,
    private formBuilder: UntypedFormBuilder,
    private preloaderService: ThemePreloaderService
  ) {
    this.translate.setDefaultLang(this.authorizationService.getLanguage());
    this.loginService = loginService;
    this.authorizationService = authorizationService;
    // this.toastr.setRootViewContainerRef(vcr);
  }

  ngOnInit() {
    this.loginService.demoConfiguration().subscribe({next: config => this.demoEnabled = !!config.enabled, error: () => this.demoEnabled = false});
    this.loginUser = this.formBuilder.group({
      username: ['', Validators.required],
      password: ['', Validators.required],
    });

    this.year = format(new Date, 'YYYY');
  }

  ngOnDestroy(): void {
  }

  ngAfterViewChecked(): void {
    // hide spinner once all loaders are completed
    if (this.preloaderService.displayed()) {
      this.preloaderService.hide();
    }
  }

  enterDemo() {
    if (this.demoLoading) return;
    this.demoLoading = true;
    this.dialog.open(DemoTokenLoginComponent, {width: '560px', maxWidth: '94vw'}).afterClosed().subscribe(session => {
      this.demoLoading = false;
      if (session) this.loginCorrect(session);
    });
  }

  public submitLogin(): void {
    this.errors = {username: {error: false}, password: {error: false}};
    if (this.loginUser.valid) {
      const loginObject = {
        login: this.loginUser.controls['username'].value,
        password: this.loginUser.controls['password'].value
      };
      this.loginService.login(loginObject.login, loginObject.password).subscribe(
        session => this.loginCorrect(session),
        error => this.loginError(<any>error)
      );
    } else {
      if (!this.loginUser.controls['username'].valid) {
        this.errors.username = {error: true, errorTag: 'FIELD_REQUIRED'};
      }
      if (!this.loginUser.controls['password'].valid) {
        this.errors.password = {error: true, errorTag: 'FIELD_REQUIRED'};
      }
    }
  }

  public loginCorrect(session: any): void {
    this.authorizationService.setCurrentSession(SessionFactory.createFromObject(session));
    this.router.navigate(['/home']);
  }

  loginError(error): void {
    if (error.code === 0) {
      this.toastr.error(CommonUtils.getTranslation(this.translate, error.message));
    } else {
      this.toastr.error(CommonUtils.getTranslation(this.translate, 'LOGIN_ERROR'));
    }
  }
}
