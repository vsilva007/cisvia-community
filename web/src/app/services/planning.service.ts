import {throwError as observableThrowError} from 'rxjs';
import {Observable} from 'rxjs';
import {map} from 'rxjs/operators';
import {Injectable} from '@angular/core';
import {HttpClientService} from './httpclient.service';
import {Planning} from '../model/planning.model';
import {PlanningFactory} from '../factories/planning.factory';
import {ProductQuantityFactory} from '../factories/productQuantity.factory';
import {ProductQuantity} from '../model/productQuantity.model';

@Injectable()
export class PlanningService {

  constructor(private http: HttpClientService) {
  }

  private basePath = 'planning';

  // get(): Observable<Planning[]> {
  //   return this.http.get(this.basePath).map(response => {
  //     if (response)
  //       return this.parseResponseArray(response);
  //     else
  //       throw Observable.throw(true);
  //   });
  // }

  getHistoryForUser(params: any): Observable<Planning[]> {
    return this.http.post(this.basePath + 'HistoryForUser', params).pipe(map(response => {
      if (response) {
        return this.parseResponseArray(response);
      } else {
        throw observableThrowError(true);
      }
    }));
  }

  getForUser(params: any): Observable<Planning[]> {
    return this.http.post(this.basePath + 'ForUser', params).pipe(map(response => {
      if (response) {
        return this.parseResponseArray(response);
      } else {
        throw observableThrowError(true);
      }
    }));
  }

  getQuantities(id: any): Observable<ProductQuantity[]> {
    return this.http.get(this.basePath + '/quantities/' + id).pipe(map(response => {
      if (response) {
        return this.parseProductQuantityResponseArray(response);
      } else {
        throw observableThrowError(true);
      }
    }));
  }

  getPlanningListForGroupAndDate(params: any): Observable<Planning[]> {
    return this.http.get(this.basePath + 'ForGroupAndDate', params).pipe(map(response => {
      if (response) {
        return this.parseResponseArray(response);
      } else {
        throw observableThrowError(true);
      }
    }));
  }

  getPlanningListForDriverAndDate(params: any): Observable<Planning[]> {
    return this.http.get(this.basePath + 'ForDriverAndDate', params).pipe(map(response => {
      if (response) {
        return this.parseResponseArray(response);
      } else {
        throw observableThrowError(true);
      }
    }));
  }

  getById(params: any): Observable<Planning> {
    return this.http.get(this.basePath, params).pipe(map(response => {
      if (response) {
        return this.parseResponseObject(response);
      } else {
        throw observableThrowError(true);
      }
    }));
  }

  add(params: any): Observable<Planning> {
    return this.http.post(this.basePath, params).pipe(map(response => {
      if (response) {
        return this.parseResponseObject(response);
      } else {
        throw observableThrowError(true);
      }
    }));
  }

  update(params: any): Observable<Planning> {
    return this.http.put(this.basePath, params).pipe(map(response => {
      if (response) {
        return this.parseResponseObject(response);
      } else {
        throw observableThrowError(true);
      }
    }));
  }

  updatePlanningsPriority(params: Planning[]): Observable<Planning[]> {
    return this.http.put(this.basePath + '/priority', params).pipe(map(response => {
      if (response) {
        return this.parseResponseArray(response);
      } else {
        throw observableThrowError(true);
      }
    }));
  }

  updateUserOrDates(params: any): Observable<Planning> {
    return this.http.put(this.basePath + '/change', params).pipe(map(response => {
      if (response) {
        return this.parseResponseObject(response);
      } else {
        throw observableThrowError(true);
      }
    }));
  }

  updateStatus(id: string, status: number) {
    return this.http.putByPath(this.basePath, {id: id, status: status}).pipe(map(response => {
      if (response) {
        return this.parseResponseObject(response);
      } else {
        throw observableThrowError(true);
      }
    }));
  }

  complete(id: string, planningTaskQuantities: any) {
    return this.http.put(this.basePath + '/complete/' + id, planningTaskQuantities).pipe(map(response => {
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
    return PlanningFactory.createFromArray(response);
  }

  parseResponseObject(response) {
    response = PlanningFactory.createFromObject(response);
    return response;
  }

  parseProductQuantityResponseArray(response) {
    response = ProductQuantityFactory.createFromArray(response);
    return response;
  }
}
