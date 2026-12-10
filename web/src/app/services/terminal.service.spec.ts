import {HttpClientTestingModule} from '@angular/common/http/testing';
import {HttpClientService} from './httpclient.service';
import {inject, TestBed} from '@angular/core/testing';

import {TerminalService} from './terminal.service';

describe('TerminalService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [HttpClientService, TerminalService]
    });
  });

  it('should be created', inject([TerminalService], (service: TerminalService) => {
    expect(service).toBeTruthy();
  }));
});
