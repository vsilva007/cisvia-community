import {HttpClientTestingModule} from '@angular/common/http/testing';
import {HttpClientService} from './httpclient.service';
import {inject, TestBed} from '@angular/core/testing';

import {PlanningService} from './planning.service';

describe('PlanningService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [HttpClientService, PlanningService]
    });
  });

  it('should be created', inject([PlanningService], (service: PlanningService) => {
    expect(service).toBeTruthy();
  }));
});
