import {HttpClientTestingModule} from '@angular/common/http/testing';
import {HttpClientService} from './httpclient.service';
import {inject, TestBed} from '@angular/core/testing';

import {LockService} from './lock.service';

describe('LockService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [HttpClientService, LockService]
    });
  });

  it('should be created', inject([LockService], (service: LockService) => {
    expect(service).toBeTruthy();
  }));
});
