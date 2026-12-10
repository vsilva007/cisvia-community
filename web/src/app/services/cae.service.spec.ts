import {HttpClientTestingModule} from '@angular/common/http/testing';
import {HttpClientService} from './httpclient.service';
import {inject, TestBed} from '@angular/core/testing';

import {CaeService} from './cae.service';

describe('CaeService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [HttpClientService, CaeService]
    });
  });

  it('should be created', inject([CaeService], (service: CaeService) => {
    expect(service).toBeTruthy();
  }));
});
