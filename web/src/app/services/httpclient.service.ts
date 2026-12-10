import {throwError as observableThrowError} from 'rxjs';
import {Observable} from 'rxjs';
import {catchError, map, timeout} from 'rxjs/operators';
import {Injectable, isDevMode} from '@angular/core';
import {HttpClient, HttpEvent, HttpParams, HttpRequest} from '@angular/common/http';
import {environment} from '../../environments/environment';
import {ApiNotificationService} from './api-notification.service';

@Injectable()
export class HttpClientService {
  readonly DEFAULT_TIMEOUT: number = 60000;
  private readonly baseUrl: string;

  constructor(private http: HttpClient, private notifications: ApiNotificationService) {
    this.baseUrl = environment.basePath;
  }

  createHeader(): any {
    return {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST'
    };
  }

  createHeaderWithContentType(): any {
    return {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST',
      'Content-Type': 'application/json'
    };
  }

  buildHttpParams(params: any): HttpParams {
    let httpParams = new HttpParams();
    if (!params) {
      return httpParams;
    }
    Object.keys(params).forEach(key => {
      const value = params[key];
      if (value) {
        httpParams = httpParams.append(key, value);
      }
    });
    return httpParams;
  }

  buildPathParams(params: any): string {
    let httpParams = '';
    if (!params) {
      return httpParams;
    }
    Object.keys(params).forEach(key => {
      const value = params[key];
      if (value) {
        httpParams = httpParams.concat('/' + value);
      }
    });
    return httpParams;
  }

  get(url: string, params?: any, theTimeout?: number) {
    theTimeout = this.evaluateTimeout(theTimeout);
    url = this.baseUrl + url + this.buildPathParams(params);
    if (isDevMode()) {
      console.log('get ' + url);
    }
    const headers = this.createHeaderWithContentType();
    return this.intercept(this.http.get(url, {
      headers: headers, withCredentials: true
    }).pipe(timeout(theTimeout), map(this.extractData),));
  }

  delete(url: string, id: any, theTimeout?: number) {
    theTimeout = this.evaluateTimeout(theTimeout);
    url = this.baseUrl + url + '/' + id;
    const headers = this.createHeaderWithContentType();
    return this.intercept(this.http.delete(url, {
      headers: headers, withCredentials: true
    }).pipe(timeout(theTimeout), map(this.extractData),));
  }

  post(url: string, data?: any, theTimeout?: number) {
    theTimeout = this.evaluateTimeout(theTimeout);
    url = this.baseUrl + url;
    if (isDevMode()) {
      console.log('post ' + url);
    }
    const headers = this.createHeaderWithContentType();
    return this.intercept(this.http.post(url, JSON.stringify(data), {
      headers: headers, withCredentials: true
    }).pipe(timeout(theTimeout), map(this.extractData),));
  }

  put(url: string, data?: any, theTimeout?: number) {
    theTimeout = this.evaluateTimeout(theTimeout);
    url = this.baseUrl + url;
    const headers = this.createHeaderWithContentType();
    if (isDevMode()) {
      console.log('put ' + url);
    }
    return this.intercept(this.http.put(url, JSON.stringify(data), {
      headers: headers, withCredentials: true
    }).pipe(timeout(theTimeout), map(this.extractData),));
  }

  putByPath(url: string, params?: any, theTimeout?: number) {
    theTimeout = this.evaluateTimeout(theTimeout);
    url = this.baseUrl + url + this.buildPathParams(params);
    if (isDevMode()) {
      console.log('put ' + url);
    }
    const headers = this.createHeader();
    return this.intercept(this.http.put(url, null, {
      headers: headers, withCredentials: true
    }).pipe(timeout(theTimeout), map(this.extractData),));
  }

  uploadFile(url: string, name: string, file: File, theTimeout?: number): Observable<HttpEvent<any>> {
    theTimeout = this.evaluateTimeout(theTimeout);
    url = this.baseUrl + url;
    const formData = new FormData();
    formData.append(name, file);
    const params = new HttpParams();
    const options = {
      params: params,
      reportProgress: true,
    };

    const req = new HttpRequest('POST', url, formData, options);
    return this.http.request(req).pipe();
  }

  private evaluateTimeout(theTimeout: number) {
    if (!theTimeout) {
      theTimeout = this.DEFAULT_TIMEOUT;
    }
    return theTimeout;
  }

  private extractData(res: Response) {
    return res;
  }

  intercept(observable: Observable<any>): Observable<any> {
    return observable.pipe(catchError(err => {
      const body = err?.error && typeof err.error === 'object' ? err.error : {};
      const message = body.message || body.error || (err?.name === 'TimeoutError' ? 'REQUEST_TIMEOUT' : 'REQUEST_FAILED');
      if (!err?.notified) this.notifications.show(message, false, body.code, body.reference);
      return observableThrowError(() => ({
        code: body.code ?? err?.status ?? 500,
        message,
        status: err?.status, notified: true, reference: body.reference
      }));
    }));
  }
}
