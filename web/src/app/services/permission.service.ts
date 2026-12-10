import {throwError as observableThrowError} from 'rxjs';
import {Observable} from 'rxjs';
import {Injectable} from '@angular/core';
import {HttpClientService} from './httpclient.service';
import {Permission} from '../model/permission.model';
import {PermissionFactory} from '../factories/permissions.factory';
import {map} from 'rxjs/operators';

@Injectable()
export class PermissionService {

  constructor(private http: HttpClientService) {
  }

  private basePath = 'permission';

  get(file: string): Observable<Permission[]> {
    return this.http.get(this.basePath, {type: file.concat('.json')}).pipe(map(response => {
      if (response) {
        return this.parseResponseArray(response);
      } else {
        throw observableThrowError(true);
      }
    }));
  }

  parseResponseArray(response) {
    return PermissionFactory.createFromArray(response);
  }

  parseResponseObject(response) {
    response = PermissionFactory.createFromObject(response);
    return response;
  }

}
