import {AfterViewInit, Component, OnInit, OnDestroy, HostListener} from '@angular/core';
import {User} from '../../model/user.model';
import {AuthorizationService} from '../../services/authorization.service';
import {CommonUtils} from '../../common/common.utils';
import {Constants} from '../../common/constants';
import {FilterSessionService} from '../../services/filter-session.service';
import $ from 'jquery';
import {Router, NavigationEnd} from '@angular/router';
import {Subscription} from 'rxjs';


/**
 * This class represents the toolbar component.
 */
@Component({
  standalone: false,
  selector: 'sd-toolbar',
  templateUrl: 'toolbar.component.html',
  styleUrls: ['toolbar.component.css']
})
export class ToolbarComponent implements AfterViewInit, OnInit, OnDestroy {
  // TypeScript public modifiers for the gentella theme
  private $BODY;
  private $MENU_TOGGLE;
  private $SIDEBAR_MENU;
  private $SIDEBAR_FOOTER;
  private $LEFT_COL;
  private $RIGHT_COL;
  private $NAV_MENU;
  private $FOOTER;
  // Public variables
  public user: User;
  get initials(): string { return ((this.user?.name?.[0] || '') + (this.user?.surname?.[0] || '')).toUpperCase(); }

  hasPermission = CommonUtils.hasPermission;
  constants = Constants;

  private navigation: Subscription;

  constructor(
    private router: Router,
    private filterSessionService: FilterSessionService,
    private authorizationService: AuthorizationService
  ) {
  }

  ngOnInit() {

    document.body.classList.remove('nav-sm');
    document.body.classList.add('nav-md');
    this.user = this.authorizationService.getCurrentUser();
    this.navigation = this.router.events.subscribe(event => { if (event instanceof NavigationEnd) this.closeMobileMenu(); });
  }

  get mobileMenuOpen() { return document.body.classList.contains('mobile-menu-open'); }
  openMobileMenu() {
    document.body.classList.add('mobile-menu-open');
    setTimeout(() => document.querySelector<HTMLButtonElement>('.mobile-menu-close')?.focus());
  }
  isSelected(path: string): boolean {
    const current = this.router.url.split(/[?#]/)[0];
    if (path === '/chargeOrders' && /^\/chargeOrders\/bulk(?:\/|$)/.test(current)) return false;
    if (path === '/reports' && current.startsWith('/reports/upload')) return false;
    return current === path || current.startsWith(path + '/');
  }

  closeMobileMenu() {
    const open = document.body.classList.contains('mobile-menu-open');
    document.body.classList.remove('mobile-menu-open');
    if (open) document.querySelector<HTMLButtonElement>('#menu_toggle')?.focus();
  }
  @HostListener('document:keydown', ['$event']) trapMobileFocus(event: KeyboardEvent) {
    if (event.key !== 'Tab' || !document.body.classList.contains('mobile-menu-open')) return;
    const links = Array.from(document.querySelectorAll<HTMLElement>('#main-navigation button, #main-navigation a[href], #main-navigation select')).filter(item => item.offsetParent !== null);
    const target = event.shiftKey ? links[links.length - 1] : links[0];
    if (document.activeElement === (event.shiftKey ? links[0] : links[links.length - 1])) { event.preventDefault(); target?.focus(); }
  }
  @HostListener('document:keydown.escape') onEscape() { this.closeMobileMenu(); }
  @HostListener('window:resize') onResize() { if (window.innerWidth > 991) this.closeMobileMenu(); }
  ngOnDestroy() { this.navigation?.unsubscribe(); this.closeMobileMenu(); }

  ngAfterViewInit(): void {
    // this.plot();
  }

  anchorClicked(event: MouseEvent) {

    const $li = $(event.currentTarget).closest('li');

    (event.currentTarget as HTMLElement).setAttribute('aria-expanded', String(!$li.is('.active')));
    if ($li.is('.active')) {
      $li.removeClass('active active-sm');
      $('ul:first', $li).slideUp(function () {
        // this.setContentHeight();
      });
    } else {
      // prevent closing menu if we are on child menu
      if (!$li.parent().is('.child_menu') && !$('body').hasClass('nav-md')) {
        $('#sidebar-menu').find('li').removeClass('active active-sm');
        $('#sidebar-menu').find('li ul').slideUp();
      }

      $li.addClass('active');

      $('ul:first', $li).slideDown(function () {
        // this.setContentHeight();
      });
    }
  }

  plot() {
    this.$BODY = $('body');
    this.$MENU_TOGGLE = $('#menu_toggle');
    this.$SIDEBAR_MENU = $('#sidebar-menu');
    this.$SIDEBAR_FOOTER = $('.sidebar-footer');
    this.$LEFT_COL = $('.left_col');
    this.$RIGHT_COL = $('.right_col');
    this.$NAV_MENU = $('.nav_menu');
    this.$FOOTER = $('footer');

    const $a = this.$SIDEBAR_MENU.find('a');
    this.$SIDEBAR_MENU.find('a').on('click', function (ev) {
      const $li = $(this).parent();

      if ($li.is('.active')) {
        $li.removeClass('active active-sm');
        $('ul:first', $li).slideUp(function () {
          this.setContentHeight();
        }.bind(this));
      } else {
        // prevent closing menu if we are on child menu
        if (!$li.parent().is('.child_menu')) {
          this.$SIDEBAR_MENU.find('li').removeClass('active active-sm');
          this.$SIDEBAR_MENU.find('li ul').slideUp();
        }

        $li.addClass('active');

        $('ul:first', $li).slideDown(function () {
          this.setContentHeight();
        }.bind(this));
      }
    });

    // toggle small or large menu
    this.$MENU_TOGGLE.on('click', function () {
      if (this.$BODY.hasClass('nav-md')) {
        this.$SIDEBAR_MENU.find('li.active ul').hide();
        this.$SIDEBAR_MENU.find('li.active').addClass('active-sm').removeClass('active');
      } else {
        this.$SIDEBAR_MENU.find('li.active-sm ul').show();
        this.$SIDEBAR_MENU.find('li.active-sm').addClass('active').removeClass('active-sm');
      }

      this.$BODY.toggleClass('nav-md nav-sm');

      this.setContentHeight();
    });

  }

  setContentHeight() {
    // reset height
    this.$RIGHT_COL.css('min-height', $(window).height());

    const bodyHeight = this.$BODY.outerHeight();
    const footerHeight = this.$BODY.hasClass('footer_fixed') ? -10 : this.$FOOTER.height();
    const leftColHeight = this.$LEFT_COL.eq(1).height() + this.$SIDEBAR_FOOTER.height();
    let contentHeight = bodyHeight < leftColHeight ? leftColHeight : bodyHeight;

    // normalize content
    contentHeight -= this.$NAV_MENU.height() + footerHeight;

    this.$RIGHT_COL.css('min-height', contentHeight);
  }

  resetFilterSession() {
    this.filterSessionService.resetFilters();
  }

  colapseNavbar() {
    // var body = $('body');
    // var menu = $('#sidebar-menu');
    //
    // menu.find('li.active-sm ul').show();
    // menu.find('li.active-sm').addClass('active').removeClass('active-sm');
    // if (body.hasClass('nav-md'))
    //   body.toggleClass('nav-md nav-sm');
    //
    // var $li = $(this).parent();
    // if (!$li.parent().is('.child_menu')) {
    //   this.$SIDEBAR_MENU.find('li').removeClass('active active-sm');
    //   this.$SIDEBAR_MENU.find('li ul').slideUp();
    // }
  }

  expandNavbar() {
    this.closeMobileMenu();
    // var body = $('body');
    // var menu = $('#sidebar-menu');
    //
    // menu.find('li.active ul').hide();
    // menu.find('li.active').addClass('active-sm').removeClass('active');
    // if (body.hasClass('nav-sm'))
    //   body.toggleClass('nav-md nav-sm');
  }
}
