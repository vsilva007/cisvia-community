import {throwError as observableThrowError} from 'rxjs';
import {Observable} from 'rxjs';
import {Injectable} from '@angular/core';
import {HttpClientService} from './httpclient.service';
import {Role} from '../model/role.model';
import {RoleFactory} from '../factories/role.factory';
import {map} from 'rxjs/operators';

@Injectable()
export class RoleService {

  constructor(private http: HttpClientService) {
  }

  private basePath = 'role';

  get(): Observable<Role[]> {
    return this.http.get(this.basePath).pipe(map(response => {
      if (response) {
        return this.parseResponseArray(response);
      } else {
        throw observableThrowError(true);
      }
    }));
  }

  getById(params: any): Observable<Role> {
    return this.http.get(this.basePath, params).pipe(map(response => {
      if (response) {
        return this.parseResponseObject(response);
      } else {
        throw observableThrowError(true);
      }
    }));
  }

  add(params: any): Observable<Role> {
    return this.http.post(this.basePath, params).pipe(map(response => {
      if (response) {
        return this.parseResponseObject(response);
      } else {
        throw observableThrowError(true);
      }
    }));
  }

  update(params: any): Observable<Role> {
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
    return RoleFactory.createFromArray(response);
  }

  parseResponseObject(response) {
    response = RoleFactory.createFromObject(response);
    return response;
  }

}
