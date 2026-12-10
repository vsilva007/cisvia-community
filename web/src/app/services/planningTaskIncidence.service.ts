import {throwError as observableThrowError} from 'rxjs';
import {Observable} from 'rxjs';
import {map} from 'rxjs/operators';
import {Injectable} from '@angular/core';
import {HttpClientService} from './httpclient.service';
import {PlanningTaskIncidenceFactory} from '../factories/planningTaskIncidence.factory';
import {PlanningTaskIncidence} from '../model/planningTaskIncidence.model';

@Injectable()
export class PlanningTaskIncidenceService {

  constructor(private http: HttpClientService) {
  }

  private basePath = 'planningTaskIncidence';

  get(): Observable<PlanningTaskIncidence[]> {
    return this.http.get('planningTaskIncidences').pipe(map(response => {
      if (response) {
        return this.parseResponseArray(response);
      } else {
        throw observableThrowError(true);
      }
    }));
  }

  getById(params: any): Observable<PlanningTaskIncidence> {
    return this.http.get(this.basePath, params).pipe(map(response => {
      if (response) {
        return this.parseResponseObject(response);
      } else {
        throw observableThrowError(true);
      }
    }));
  }

  getWithPlanningTaskId(planningTaskId: string): Observable<PlanningTaskIncidence[]> {
    return this.http.get(this.basePath + '?planningTaskId=' + planningTaskId).pipe(map(response => {
      if (response) {
        return this.parseResponseArray(response);
      } else {
        throw observableThrowError(true);
      }
    }));
  }

  add(params: any): Observable<PlanningTaskIncidence> {
    return this.http.post(this.basePath, params).pipe(map(response => {
      if (response) {
        return this.parseResponseObject(response);
      } else {
        throw observableThrowError(true);
      }
    }));
  }

  update(params: any): Observable<PlanningTaskIncidence> {
    return this.http.put(this.basePath, params).pipe(map(response => this.parseResponseObject(response)));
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
    return PlanningTaskIncidenceFactory.createFromArray(response);
  }

  parseResponseObject(response) {
    response = PlanningTaskIncidenceFactory.createFromObject(response);
    return response;
  }

}
