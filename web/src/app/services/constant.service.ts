import {Observable} from 'rxjs';
import {map} from 'rxjs/operators';
import {Injectable} from '@angular/core';
import {HttpClientService} from './httpclient.service';
import {ConstantFactory} from '../factories/constants.factory';

@Injectable()
export class ConstantService {

  constructor(private http: HttpClientService) {
  }

  private basePath = 'constants';

  get<type>(file: string): Observable<type[]> {
    return this.http.get(this.basePath, {type: file.concat('.json')}).pipe(map(response => response as type[]));
  }

  parseResponseArray(response) {
    return ConstantFactory.createFromArray(response);
  }

  parseResponseObject(response) {
    response = ConstantFactory.createFromObject(response);
    return response;
  }

}
