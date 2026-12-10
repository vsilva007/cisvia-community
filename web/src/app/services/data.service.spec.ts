import {HttpClientTestingModule} from '@angular/common/http/testing';
import {HttpClientService} from './httpclient.service';
import {inject, TestBed} from '@angular/core/testing';

import {DataService} from './data.service';

describe('DataService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [HttpClientService, DataService]
    });
  });

  it('should be created', inject([DataService], (service: DataService) => {
    expect(service).toBeTruthy();
  }));
});
