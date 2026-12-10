import {componentTestModule} from '../../../component-test-module';
import {waitForAsync, ComponentFixture, TestBed} from '@angular/core/testing';

import {ViewTerminalComponent} from './view-terminal.component';

describe('ViewTerminalComponent', () => {
  let component: ViewTerminalComponent;
  let fixture: ComponentFixture<ViewTerminalComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      ...componentTestModule(),
      
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ViewTerminalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
