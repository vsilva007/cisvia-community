import {Component, ElementRef, HostListener} from '@angular/core';
import {ThemeService} from '../../services/theme.service';
import {AuthorizationService} from '../../services/authorization.service';
import {TranslateService} from '@ngx-translate/core';
import {CommonUtils} from '../../common/common.utils';
import {Constants} from '../../common/constants';
import {User} from '../../model/user.model';

@Component({standalone: false, selector: 'sd-navbar', templateUrl: 'navbar.component.html', styleUrls: ['navbar.component.css']})
export class NavbarComponent {
  readonly languages = [{code: 'es', label: 'Español'}, {code: 'en', label: 'English'}, {code: 'fr', label: 'Français'}, {code: 'ca', label: 'Català'}];
  user: User;
  language: string;
  settingsOpen = false;
  userPanelOpen = false;

  constructor(public theme: ThemeService, private authorization: AuthorizationService, private translate: TranslateService, private element: ElementRef<HTMLElement>) {}
  ngOnInit() { this.user = this.authorization.getCurrentUser(); this.language = this.authorization.getLanguage(); }
  get canViewUser() {
    return CommonUtils.hasPermission(Constants.PERMISSION_ADMIN, this.user.role.permissions) || CommonUtils.hasPermission(Constants.PERMISSION_USERS_VIEW, this.user.role.permissions);
  }
  changeLanguage(language: string) {
    this.authorization.setLanguage(language);
    this.language = language;
    document.documentElement.lang = language;
    this.translate.use(language);
  }
  onClickLogOut() { this.authorization.logout(); }
  @HostListener('keydown.escape', ['$event']) closeSettings(event: KeyboardEvent) {
    if (!this.settingsOpen) return;
    event.stopPropagation();
    this.settingsOpen = this.userPanelOpen = false;
    this.element.nativeElement.querySelector<HTMLButtonElement>('#settings-trigger')?.focus();
  }
}
