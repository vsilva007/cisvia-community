import {throwError as observableThrowError} from 'rxjs';
import {Observable} from 'rxjs';
import {Injectable} from '@angular/core';
import {HttpClientService} from './httpclient.service';
import {UploadFactory} from '../factories/upload.factory';
import {DataFactory} from '../factories/data.factory';
import {Data} from '../model/data.model';
import {HeptanStats} from '../model/heptanStats.model';
import {HeptanStatsFactory} from '../factories/heptanStats.factory';
import {map} from 'rxjs/operators';

@Injectable()
export class UploadService {

  constructor(private http: HttpClientService) {
  }

  private basePath = 'file';

  get(name: string): Observable<Data> {
    return this.http.get(name).pipe(map(response => {
      if (response) {
        return DataFactory.createFromObject(response);
      } else {
        throw observableThrowError(true);
      }
    }));
  }

  stats(): Observable<HeptanStats> {
    return this.http.get('stats').pipe(map(response => {
      if (response) {
        return this.parseStatsResponseObject(response);
      } else {
        throw observableThrowError(true);
      }
    }));
  }

  process(tolerance: number, reprocess: number): Observable<Data> {
    return this.http.get('process/' + tolerance + '?reprocess=' + reprocess, undefined, 60000).pipe(map(response => {
      if (response) {
        return this.parseResponseObject(response);
      } else {
        throw observableThrowError(true);
      }
    }));
  }

  upload(name: string, file: File, append: boolean) {
    return this.http.uploadFile(this.basePath + '/' + append, name, file, 600000).pipe(map(response => {
      if (response) {
        return this.parseResponseObject(response);
      } else {
        throw observableThrowError(true);
      }
    }));
  }

  parseResponseObject(response) {
    response = UploadFactory.createFromObject(response);
    return response;
  }


  private parseStatsResponseObject(response: any) {
    response = HeptanStatsFactory.createFromObject(response);
    return response;
  }
}
