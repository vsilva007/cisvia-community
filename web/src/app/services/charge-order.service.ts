import {throwError as observableThrowError} from 'rxjs';
import {Observable} from 'rxjs';
import {map} from 'rxjs/operators';
import {Injectable} from '@angular/core';
import {HttpClientService} from './httpclient.service';
import {ChargeOrder} from '../model/chargeOrder.model';
import {ChargeOrderFactory} from '../factories/chargeOrder.factory';

@Injectable()
export class ChargeOrderService {

  constructor(private http: HttpClientService) {
  }

  private basePath = 'chargeOrder';

  // get(): Observable<ChargeOrder[]> {
  //   return this.http.get(this.basePath).map(response => {
  //     if (response)
  //       return this.parseResponseArray(response);
  //     else
  //       throw Observable.throw(true);
  //   });
  // }

  getHistoryForUser(params: any): Observable<ChargeOrder[]> {
    return this.http.post(this.basePath + 'HistoryForUser', params).pipe(map(response => {
      if (response) {
        return this.parseResponseArray(response);
      } else {
        throw observableThrowError(true);
      }
    }));
  }

  getForUser(params: any): Observable<ChargeOrder[]> {
    return this.http.post(this.basePath + 'ForUser', params).pipe(map(response => {
      if (response) {
        return this.parseResponseArray(response);
      } else {
        throw observableThrowError(true);
      }
    }));
  }

  getById(params: any): Observable<ChargeOrder> {
    return this.http.get(this.basePath, params).pipe(map(response => {
      if (response) {
        return this.parseResponseObject(response);
      } else {
        throw observableThrowError(true);
      }
    }));
  }

  getAssignableChargeOrders(params: any): Observable<ChargeOrder[]> {
    const subPath = '/assignable';
    return this.http.get(this.basePath + subPath, params).pipe(map(response => {
      if (response) {
        return this.parseResponseArray(response);
      } else {
        throw observableThrowError(true);
      }
    }));
  }

  getWithOrderId(id: string): Observable<ChargeOrder[]> {
    const subPath = '/forOrder';
    return this.http.get(this.basePath + subPath + '/' + id).pipe(map(response => {
      if (response) {
        return this.parseResponseArray(response);
      } else {
        throw observableThrowError(true);
      }
    }));
  }

  add(params: any): Observable<ChargeOrder> {
    return this.http.post(this.basePath, params).pipe(map(response => {
      if (response) {
        return this.parseResponseObject(response);
      } else {
        throw observableThrowError(true);
      }
    }));
  }

  update(params: any): Observable<ChargeOrder> {
    return this.http.put(this.basePath, params).pipe(map(response => {
      if (response) {
        return this.parseResponseObject(response);
      } else {
        throw observableThrowError(true);
      }
    }));
  }

  lock(params: any): Observable<ChargeOrder> {
    return this.http.put(this.basePath + '/lock', params).pipe(map(response => {
      if (response) {
        return this.parseResponseObject(response);
      } else {
        throw observableThrowError(true);
      }
    }));
  }

  expires(params: any): Observable<ChargeOrder> {
    return this.http.put(this.basePath + '/expires', params).pipe(map(response => {
      if (response) {
        return this.parseResponseObject(response);
      } else {
        throw observableThrowError(true);
      }
    }));
  }

  detachOrder(id: string): Observable<ChargeOrder> {
    return this.http.put(this.basePath + '/' + id + '/detachOrder', {}).pipe(map(response => this.parseResponseObject(response)));
  }

  updateFieldWithQueryParams(id: string, field: string, value: any): Observable<ChargeOrder> {
    return this.http.put(this.basePath + '/' + id + '/' + field + '?value=' + encodeURIComponent(value), {}).pipe(map(response => {
      if (response) {
        return this.parseResponseObject(response);
      } else {
        throw observableThrowError(true);
      }
    }));
  }

  updateFieldWithBodyParams(id: string, field: string, params: any): Observable<ChargeOrder> {
    return this.http.put(this.basePath + '/' + id + '/' + field, params).pipe(map(response => {
      if (response) {
        return this.parseResponseObject(response);
      } else {
        throw observableThrowError(true);
      }
    }));
  }

  delete(id: string): Observable<string> {
    return this.http.delete(this.basePath, id).pipe(map(response => {
      if (response) {
        return response;
      } else {
        throw observableThrowError(true);
      }
    }));
  }

  dehistorize(id: string): Observable<string> {
    return this.http.put(this.basePath + '/dehistorize/' + id).pipe(map(response => {
      if (response) {
        return response;
      } else {
        throw observableThrowError(true);
      }
    }));
  }

  parseResponseArray(response) {
    return ChargeOrderFactory.createFromArray(response);
  }

  parseResponseObject(response) {
    response = ChargeOrderFactory.createFromObject(response);
    return response;
  }
}
