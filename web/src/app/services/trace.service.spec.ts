import {HttpClientTestingModule} from '@angular/common/http/testing';
import {HttpClientService} from './httpclient.service';
import {inject, TestBed} from '@angular/core/testing';

import {TraceService} from './trace.service';

describe('TraceService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [HttpClientService, TraceService]
    });
  });

  it('should be created', inject([TraceService], (service: TraceService) => {
    expect(service).toBeTruthy();
  }));
});
