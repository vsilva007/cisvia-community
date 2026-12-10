import {HttpClientTestingModule} from '@angular/common/http/testing';
import {HttpClientService} from './httpclient.service';
import {inject, TestBed} from '@angular/core/testing';

import {FilterSessionService} from './filter-session.service';

describe('FilterSessionService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [HttpClientService, FilterSessionService]
    });
  });

  it('should be created', inject([FilterSessionService], (service: FilterSessionService) => {
    expect(service).toBeTruthy();
  }));
});
