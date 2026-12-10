import {HttpClientTestingModule} from '@angular/common/http/testing';
import {HttpClientService} from './httpclient.service';
import {inject, TestBed} from '@angular/core/testing';

import {PermissionService} from './permission.service';

describe('PermissionService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [HttpClientService, PermissionService]
    });
  });

  it('should be created', inject([PermissionService], (service: PermissionService) => {
    expect(service).toBeTruthy();
  }));
});
