import {throwError as observableThrowError} from 'rxjs';
import {Observable} from 'rxjs';
import {map} from 'rxjs/operators';
import {Injectable} from '@angular/core';
import {HttpClientService} from './httpclient.service';
import {User} from '../model/user.model';
import {UserFactory} from '../factories/user.factory';

@Injectable()
export class LoginService {

  constructor(private http: HttpClientService) {
  }

  private basePath = 'login';

  login(user: string, pass: string): Observable<User> {
    const params = {
      login: user,
      password: pass,
    };
    return this.http.post(this.basePath, params).pipe(map(response => {
      if (response) {
        return this.parseResponseObject(response);
      } else {
        throw observableThrowError(true);
      }
    }));
  }

  demoConfiguration(): Observable<any> { return this.http.get('configuration/demo'); }
  demoLogin(token: string): Observable<User> { return this.http.post('demo/login', {token}).pipe(map(response => this.parseResponseObject(response))); }

  parseResponseObject(response) {
    response = UserFactory.createFromObject(response);
    return response;
  }

}
