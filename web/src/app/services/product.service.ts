import {throwError as observableThrowError} from 'rxjs';
import {Observable} from 'rxjs';
import {map} from 'rxjs/operators';
import {Injectable} from '@angular/core';
import {HttpClientService} from './httpclient.service';
import {ProductFactory} from '../factories/product.factory';
import {Product} from '../model/product.model';

@Injectable()
export class ProductService {

  constructor(private http: HttpClientService) {
  }

  private basePath = 'product';

  get(): Observable<Product[]> {
    return this.http.get(this.basePath).pipe(map(response => {
      if (response) {
        return this.parseResponseArray(response);
      } else {
        throw observableThrowError(true);
      }
    }));
  }

  getById(params: any): Observable<Product> {
    return this.http.get(this.basePath, params).pipe(map(response => {
      if (response) {
        return this.parseResponseObject(response);
      } else {
        throw observableThrowError(true);
      }
    }));
  }

  add(params: any): Observable<Product> {
    return this.http.post(this.basePath, params).pipe(map(response => {
      if (response) {
        return this.parseResponseObject(response);
      } else {
        throw observableThrowError(true);
      }
    }));
  }

  update(params: any): Observable<Product> {
    return this.http.put(this.basePath, params).pipe(map(response => {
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
    return ProductFactory.createFromArray(response);
  }

  parseResponseObject(response) {
    response = ProductFactory.createFromObject(response);
    return response;
  }

}
