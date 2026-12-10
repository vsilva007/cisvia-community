import {throwError as observableThrowError} from 'rxjs';
import {Observable} from 'rxjs';
import {map} from 'rxjs/operators';
import {Injectable} from '@angular/core';
import {HttpClientService} from './httpclient.service';
import {Vehicle} from '../model/vehicle.model';
import {VehicleFactory} from '../factories/vehicle.factory';
import {VeosatFactory} from '../factories/veosat.factory';
import {Veosat} from '../model/veosat.model';
import {SummaryFactory} from '../factories/summary.factory';
import {Summary} from '../model/summary.model';
import {SummaryDatesFactory} from '../factories/summaryDates.factory';
import {HeptanDistanceFactory} from '../factories/heptanDistance.factory';
import {HeptanDistance} from '../model/heptanDistance.model';

@Injectable()
export class DataService {

  constructor(private http: HttpClientService) {
  }

  private basePath = 'data';

  getVehicles(): Observable<Vehicle[]> {
    return this.http.get(this.basePath + '/vehicles').pipe(map(response => {
      if (response) {
        return VehicleFactory.createFromArray(response);
      } else {
        throw observableThrowError(true);
      }
    }));
  }

  getVeosatData(): Observable<Veosat[]> {
    return this.http.get(this.basePath + '/veosat/top').pipe(map(response => {
      if (response) {
        return VeosatFactory.createFromArray(response);
      } else {
        throw observableThrowError(true);
      }
    }));
  }

  getVeosatFilteredData(params: any): Observable<Veosat[]> {
    return this.http.post(this.basePath + '/veosat/filter', params).pipe(map(response => {
      if (response) {
        return VeosatFactory.createFromArray(response);
      } else {
        throw observableThrowError(true);
      }
    }));
  }

  getSummaryByDate(date: number): Observable<Summary[]> {
    return this.http.get(this.basePath + '/summary/' + date).pipe(map(response => {
      if (response) {
        return SummaryFactory.createFromArray(response);
      } else {
        throw observableThrowError(true);
      }
    }));
  }

  getSummaryDates(): Observable<number[]> {
    return this.http.get(this.basePath + '/summaryDates').pipe(map(response => {
      if (response) {
        return SummaryDatesFactory.createFromArray(response);
      } else {
        throw observableThrowError(true);
      }
    }));
  }

  updateStatus(veosatId: string, status: number): Observable<Veosat> {
    return this.http.putByPath(this.basePath + '/veosat/reviewStatus/' + veosatId + '/' + status).pipe(map(response => {
      if (response) {
        return VeosatFactory.createFromObject(response);
      } else {
        throw observableThrowError(true);
      }
    }));
  }

  getNearClients(params: any): Observable<HeptanDistance[]> {
    return this.http.get('nearClients', params).pipe(map(response => {
      if (response) {
        return HeptanDistanceFactory.createFromArray(response);
      } else {
        throw observableThrowError(true);
      }
    }));
  }

  // getNearAxLocations(params: any): Observable<Ax[]> {
  //   return this.http.get(this.basePath + '/nearLocation', params).map(response => {
  //     if (response)
  //       return AxFactory.createFromArray(response);
  //     else
  //       throw Observable.throw(true);
  //   });
  // }
}
