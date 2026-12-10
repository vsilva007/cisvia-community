import {throwError as observableThrowError} from 'rxjs';
import {Observable} from 'rxjs';
import {map} from 'rxjs/operators';
import {Injectable} from '@angular/core';
import {HttpClientService} from './httpclient.service';
import {Status} from '../model/status.model';
import {StatusFactory} from '../factories/status.factory';

@Injectable()
export class StatusService {

  constructor(private http: HttpClientService) {
  }

  private basePath = 'status';

  get(type: string): Observable<Status[]> {
    return this.http.get(this.basePath, {type: type.concat('.json')}).pipe(map(response => {
      if (response) {
        return this.parseResponseArray(response);
      } else {
        throw observableThrowError(true);
      }
    }));
  }

  parseResponseArray(response) {
    return StatusFactory.createFromArray(response);
  }

  parseResponseObject(response) {
    response = StatusFactory.createFromObject(response);
    return response;
  }

}
