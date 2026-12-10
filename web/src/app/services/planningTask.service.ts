import {throwError as observableThrowError} from 'rxjs';
import {Observable} from 'rxjs';
import {map} from 'rxjs/operators';
import {Injectable} from '@angular/core';
import {HttpClientService} from './httpclient.service';
import {PlanningTask} from '../model/planningTask.model';
import {PlanningTaskFactory} from '../factories/planningTask.factory';

@Injectable()
export class PlanningTaskService {

  constructor(private http: HttpClientService) {
  }

  private basePath = 'planningTask';

  get(): Observable<PlanningTask[]> {
    return this.http.get('planningTasks').pipe(map(response => {
      if (response) {
        return this.parseResponseArray(response);
      } else {
        throw observableThrowError(true);
      }
    }));
  }

  getById(params: any): Observable<PlanningTask> {
    return this.http.get(this.basePath, params).pipe(map(response => {
      if (response) {
        return this.parseResponseObject(response);
      } else {
        throw observableThrowError(true);
      }
    }));
  }

  getWithPlanningId(planningId: string): Observable<PlanningTask[]> {
    return this.http.get(this.basePath + '?planningId=' + planningId).pipe(map(response => {
      if (response) {
        return this.parseResponseArray(response);
      } else {
        throw observableThrowError(true);
      }
    }));
  }

  add(params: any): Observable<PlanningTask> {
    return this.http.post(this.basePath, params).pipe(map(response => {
      if (response) {
        return this.parseResponseObject(response);
      } else {
        throw observableThrowError(true);
      }
    }));
  }

  update(params: any): Observable<PlanningTask> {
    return this.http.put(this.basePath, params).pipe(map(response => {
      if (response) {
        return this.parseResponseObject(response);
      } else {
        throw observableThrowError(true);
      }
    }));
  }

  updateStatus(planningTaskId: string, status: number): Observable<PlanningTask> {
    return this.http.putByPath(this.basePath + '/' + planningTaskId + '/' + status).pipe(map(response => {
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
    return PlanningTaskFactory.createFromArray(response);
  }

  parseResponseObject(response) {
    response = PlanningTaskFactory.createFromObject(response);
    return response;
  }

}
