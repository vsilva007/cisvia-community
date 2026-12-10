import {throwError as observableThrowError} from 'rxjs';
import {Observable} from 'rxjs';
import {map} from 'rxjs/operators';
import {Injectable} from '@angular/core';
import {HttpClientService} from './httpclient.service';
import {Order} from '../model/order.model';
import {OrderFactory} from '../factories/order.factory';
import {OrderClient} from '../model/orderClient.model';
import {OrderClientFactory} from '../factories/orderClient.factory';

@Injectable()
export class OrderService {

  constructor(private http: HttpClientService) {
  }

  private basePath = 'order';

  // get(): Observable<Order[]> {
  //   return this.http.get(this.basePath).map(response => {
  //     if (response)
  //       return this.parseResponseArray(response);
  //     else
  //       throw Observable.throw(true);
  //   });
  // }

  getHistoryForUser(params: any): Observable<Order[]> {
    return this.http.post(this.basePath + 'HistoryForUser', params).pipe(map(response => {
      if (response) {
        return this.parseResponseArray(response);
      } else {
        throw observableThrowError(true);
      }
    }));
  }

  getForUser(params: any): Observable<Order[]> {
    return this.http.post(this.basePath + 'ForUser', params).pipe(map(response => {
      if (response) {
        return this.parseResponseArray(response);
      } else {
        throw observableThrowError(true);
      }
    }));
  }

  getById(params: any): Observable<Order> {
    return this.http.get(this.basePath, params).pipe(map(response => {
      if (response) {
        return this.parseResponseObject(response);
      } else {
        throw observableThrowError(true);
      }
    }));
  }

  getAssignableOrders(params: any): Observable<Order[]> {
    let subPath = '/assignable';
    return this.http.get(this.basePath + subPath, params).pipe(map(response => {
      if (response) {
        return this.parseResponseArray(response);
      } else {
        throw observableThrowError(true);
      }
    }));
  }

  getSchedulableOrders(params: any): Observable<Order[]> {
    let subPath = '/schedulable';
    return this.http.get(this.basePath + subPath, params).pipe(map(response => {
      if (response) {
        return this.parseResponseArray(response);
      } else {
        throw observableThrowError(true);
      }
    }));
  }

  evaluateProductQuantities(orderId: string, params: any): Observable<OrderClient[]> {
    let subPath = '/evalProductQuantities';
    return this.http.post(this.basePath + subPath + '?orderId=' + orderId, params).pipe(map(response => {
      if (response) {
        return OrderClientFactory.createFromArray(response);
      } else {
        throw observableThrowError(true);
      }
    }));
  }

  add(params: any): Observable<Order> {
    return this.http.post(this.basePath, params).pipe(map(response => {
      if (response) {
        return this.parseResponseObject(response);
      } else {
        throw observableThrowError(true);
      }
    }));
  }

  update(params: any): Observable<Order> {
    return this.http.put(this.basePath, params).pipe(map(response => {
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
    return OrderFactory.createFromArray(response);
  }

  parseResponseObject(response) {
    response = OrderFactory.createFromObject(response);
    return response;
  }

}
