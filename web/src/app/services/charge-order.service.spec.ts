import {HttpClientTestingModule} from '@angular/common/http/testing';
import {HttpClientService} from './httpclient.service';
import {inject, TestBed} from '@angular/core/testing';

import {ChargeOrderService} from './charge-order.service';

describe('ChargeOrderService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [HttpClientService, ChargeOrderService]
    });
  });

  it('should be created', inject([ChargeOrderService], (service: ChargeOrderService) => {
    expect(service).toBeTruthy();
  }));
});
