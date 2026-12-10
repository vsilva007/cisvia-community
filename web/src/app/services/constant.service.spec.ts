import {HttpClientTestingModule} from '@angular/common/http/testing';
import {HttpClientService} from './httpclient.service';
import {inject, TestBed} from '@angular/core/testing';

import {ConstantService} from './constant.service';

describe('ConstantService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [HttpClientService, ConstantService]
    });
  });

  it('should be created', inject([ConstantService], (service: ConstantService) => {
    expect(service).toBeTruthy();
  }));
});
