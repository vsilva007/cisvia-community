import {HttpClientTestingModule} from '@angular/common/http/testing';
import {HttpClientService} from './httpclient.service';
import {inject, TestBed} from '@angular/core/testing';

import {PlanningTaskService} from './planningTask.service';

describe('PlanningTaskService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [HttpClientService, PlanningTaskService]
    });
  });

  it('should be created', inject([PlanningTaskService], (service: PlanningTaskService) => {
    expect(service).toBeTruthy();
  }));
});
