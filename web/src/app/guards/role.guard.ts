import {Injectable} from '@angular/core';
import {ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot} from '@angular/router';
import {Observable} from 'rxjs';
import {AuthorizationService} from '../services/authorization.service';
import {User} from '../model/user.model';
import {CommonUtils} from '../common/common.utils';

@Injectable()
export class RoleGuard implements CanActivate {

  hasPermission = CommonUtils.hasPermission;

  constructor(private router: Router, private authorization: AuthorizationService) {
  }

  canActivate(
    next: ActivatedRouteSnapshot,
    state: RouterStateSnapshot): Observable<boolean> | Promise<boolean> | boolean {

    const user: User = this.authorization.getCurrentUser();
    if (!user) {
      return false;
    }

    let permissionFound = false;
    const roles: string[] = next.data['roles'] as Array<string>;
    roles.forEach(role => {
      if (this.hasPermission(role, user.role.permissions)) {
        permissionFound = true;
        return;
      }
    });

    if (!permissionFound) {
      this.router.navigate(['/unauthorized']);
    }
    return permissionFound;
  }
}
