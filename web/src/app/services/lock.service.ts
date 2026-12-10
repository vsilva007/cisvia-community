import {throwError as observableThrowError} from 'rxjs';
import {Observable} from 'rxjs';
import {Injectable} from '@angular/core';
import {HttpClientService} from './httpclient.service';
import {Lock} from '../model/lock.model';
import {LockFactory} from '../factories/lock.factory';
import {map} from 'rxjs/operators';

@Injectable()
export class LockService {

  constructor(private http: HttpClientService) {
  }

  private basePath = 'lock';

  get(): Observable<Lock[]> {
    return this.http.get(this.basePath).pipe(map(response => {
      if (response) {
        return this.parseResponseArray(response);
      } else {
        throw observableThrowError(true);
      }
    }));
  }

  parseResponseArray(response) {
    return LockFactory.createFromArray(response);
  }

  parseResponseObject(response) {
    response = LockFactory.createFromObject(response);
    return response;
  }

}
