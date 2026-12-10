import {throwError as observableThrowError} from 'rxjs';
import {Observable} from 'rxjs';
import {map} from 'rxjs/operators';
import {Injectable} from '@angular/core';
import {HttpClientService} from './httpclient.service';
import {DashboardFactory} from '../factories/dashboard.factory';
import {Dashboard} from '../model/dashboard.model';
import {DashboardStatusFactory} from '../factories/dashboardStatus.factory';
import {DashboardStatus} from '../model/dashboardStatus.model';

@Injectable()
export class DashboardService {

  static readonly ORDERS_CREATED: string = 'createdOrdersByDay';
  static readonly ORDERS_COMPLETED: string = 'completedOrdersByDay';
  static readonly CHARGE_ORDERS_CREATED: string = 'createdChargeOrdersByDay';
  static readonly CHARGE_ORDERS_COMPLETED: string = 'completedChargeOrdersByDay';
  static readonly PLANNINGS_CREATED: string = 'createdPlanningsByDay';
  static readonly PLANNINGS_COMPLETED: string = 'completedPlanningsByDay';
  static readonly PLANNINGS_INCIDENCE: string = 'incidencePlanningsByDay';

  static readonly ORDER_BYSTATUS: string = 'orderByStatus';
  static readonly CHARGE_ORDER_BYSTATUS: string = 'chargeOrderByStatus';
  static readonly PLANNING_BYSTATUS: string = 'planningByStatus';

  constructor(private http: HttpClientService) {
  }

  private basePath = 'dashboard';

  get(action: string): Observable<Dashboard[]> {
    return this.http.get(this.basePath + '/' + action).pipe(map(response => {
      if (response) {
        return this.parseResponseArray(response);
      } else {
        throw observableThrowError(true);
      }
    }));
  }

  getStatus(action: string): Observable<DashboardStatus[]> {
    return this.http.get(this.basePath + '/' + action).pipe(map(response => {
      if (response) {
        return this.parseStatusResponseArray(response);
      } else {
        throw observableThrowError(true);
      }
    }));
  }

  getInsights(action: 'businessInsights' | 'technicalInsights'): Observable<any> {
    return this.http.get(this.basePath + '/' + action);
  }

  getGoogleUsage(): Observable<any> { return this.http.get('maps/google/usage'); }

  parseResponseArray(response) {
    return DashboardFactory.createFromArray(response);
  }

  parseResponseObject(response) {
    response = DashboardFactory.createFromObject(response);
    return response;
  }

  parseStatusResponseArray(response) {
    return DashboardStatusFactory.createFromArray(response);
  }

  parseStatusResponseObject(response) {
    response = DashboardStatusFactory.createFromObject(response);
    return response;
  }

}
