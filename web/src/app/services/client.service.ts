import {throwError as observableThrowError} from 'rxjs';
import {Observable} from 'rxjs';
import {map} from 'rxjs/operators';
import {Injectable} from '@angular/core';
import {HttpClientService} from './httpclient.service';
import {ClientFactory} from '../factories/client.factory';
import {Client} from '../model/client.model';

@Injectable()
export class ClientService {

  constructor(private http: HttpClientService) {
  }

  private basePath = 'client';

  get(): Observable<Client[]> {
    return this.http.get(this.basePath).pipe(map(response => {
      if (response) {
        return this.parseResponseArray(response);
      } else {
        throw observableThrowError(true);
      }
    }));
  }

  getForUser(params: any): Observable<Client[]> {
    return this.http.get(this.basePath + 'ForUser', params).pipe(map(response => {
      if (response) {
        return this.parseResponseArray(response);
      } else {
        throw observableThrowError(true);
      }
    }));
  }

  getForBase(params: any): Observable<Client[]> {
    return this.http.get(this.basePath + 'ForBase', params).pipe(map(response => {
      if (response) {
        return this.parseResponseArray(response);
      } else {
        throw observableThrowError(true);
      }
    }));
  }

  validateCif(id: string, cif: string): Observable<any> {
    const path = 'clientByCif';
    return this.http.get(path + '/' + id + '/' + cif).pipe(map(response => {
      if (response) {
        return true;
      } else {
        throw observableThrowError(true);
      }
    }));
  }

  getById(params: any): Observable<Client> {
    return this.http.get(this.basePath, params).pipe(map(response => {
      if (response) {
        return this.parseResponseObject(response);
      } else {
        throw observableThrowError(true);
      }
    }));
  }

  add(params: any): Observable<Client> {
    return this.http.post(this.basePath, params).pipe(map(response => {
      if (response) {
        return this.parseResponseObject(response);
      } else {
        throw observableThrowError(true);
      }
    }));
  }

  update(params: any): Observable<Client> {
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

  parseResponseArray(response) {
    return ClientFactory.createFromArray(response);
  }

  parseResponseObject(response) {
    response = ClientFactory.createFromObject(response);
    return response;
  }
}
