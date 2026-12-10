import {TestBed} from '@angular/core/testing';
import {ActivatedRouteSnapshot, Router, RouterStateSnapshot} from '@angular/router';
import {RoleGuard} from './role.guard';
import {AuthorizationService} from '../services/authorization.service';

describe('RoleGuard', () => {
  const route = new ActivatedRouteSnapshot();
  route.data = {roles: ['administrator', 'reports-home']};
  let authorization: {getCurrentUser: jasmine.Spy};
  let router: {navigate: jasmine.Spy};
  let guard: RoleGuard;

  beforeEach(() => {
    authorization = {getCurrentUser: jasmine.createSpy().and.returnValue(null)};
    router = {navigate: jasmine.createSpy()};
    TestBed.configureTestingModule({providers: [RoleGuard,
      {provide: AuthorizationService, useValue: authorization},
      {provide: Router, useValue: router}
    ]});
    guard = TestBed.inject(RoleGuard);
  });

  it('rejects an unauthenticated visitor', () => {
    expect(guard.canActivate(route, {} as RouterStateSnapshot)).toBeFalse();
  });

  it('allows a user with any required permission', () => {
    authorization.getCurrentUser.and.returnValue({role: {permissions: [{name: 'reports-home'}]}});
    expect(guard.canActivate(route, {} as RouterStateSnapshot)).toBeTrue();
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('keeps rejecting a user without permission on repeated navigation', () => {
    authorization.getCurrentUser.and.returnValue({role: {permissions: []}});
    expect(guard.canActivate(route, {} as RouterStateSnapshot)).toBeFalse();
    expect(guard.canActivate(route, {} as RouterStateSnapshot)).toBeFalse();
    expect(router.navigate).toHaveBeenCalledWith(['/unauthorized']);
  });
});
