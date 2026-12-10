import {AuthorizationService} from './authorization.service';
import {Router} from '@angular/router';
import {DemoAccessService} from './demo-access.service';
import {Injectable, ErrorHandler, Injector} from '@angular/core';
import {HttpErrorResponse, HttpEvent, HttpHandler, HttpInterceptor, HttpRequest, HttpResponse} from '@angular/common/http';
import {Observable, throwError} from 'rxjs';
import {catchError, tap} from 'rxjs/operators';
import {environment} from '../../environments/environment';
import {ApiNotificationService} from './api-notification.service';

@Injectable()
export class ApiNotificationInterceptor implements HttpInterceptor {
  constructor(private notifications: ApiNotificationService, private demoAccess: DemoAccessService, private injector: Injector) {}
  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    if (!request.url.startsWith(environment.basePath)) return next.handle(request);
    if (!['GET', 'HEAD', 'OPTIONS'].includes(request.method))
      request = request.clone({setHeaders: {'X-Cisvia-Request': '1'}});
    return next.handle(request).pipe(tap(event => {
      if (event instanceof HttpResponse && ['POST','PUT','PATCH','DELETE'].includes(request.method) && !request.url.includes('/activity/')) this.demoAccess.refresh();
      if (event instanceof HttpResponse && event.headers.get('X-Cisvia-Warning')) this.notifications.show(event.headers.get('X-Cisvia-Warning'), true);
    }), catchError((error: HttpErrorResponse) => {
      if (['POST','PUT','PATCH','DELETE'].includes(request.method) && [403,404,409].includes(error.status)) this.demoAccess.refresh();
      const body = error.error && typeof error.error === 'object' ? error.error : {};
      if (error.status === 401 && body.message === 'DEMO_TOKEN_INVALID' && !request.url.endsWith('/demo/login')) {
        const auth = this.injector.get(AuthorizationService);
        if (auth.getCurrentUser()?.role?.type === 'DEMO') {
          auth.removeCurrentSession();
          this.injector.get(Router).navigate(['/login']);
        }
      }
      const fallback = error.status === 0 ? 'NETWORK_ERROR' : error.status === 401 ? 'AUTH_REQUIRED' : error.status === 403 ? 'ACCESS_DENIED' : error.status >= 500 ? 'SERVER_ERROR' : 'REQUEST_FAILED';
      this.notifications.show(body.message || body.error || fallback, false, body.code, body.reference);
      (error as any).notified = true;
      return throwError(() => error);
    }));
  }
}

@Injectable()
export class WebErrorHandler implements ErrorHandler {
  constructor(private injector: Injector) {}
  handleError(error: any) {
    console.error(error);
    if (!error?.notified && !error?.rejection?.notified) this.injector.get(ApiNotificationService).show('WEB_UNEXPECTED_ERROR');
  }
}
