import {componentTestModule} from '../../../component-test-module';
import {waitForAsync, ComponentFixture, TestBed} from '@angular/core/testing';

import {AddTerminalComponent} from './add-terminal.component';

describe('AddTerminalComponent', () => {
  let component: AddTerminalComponent;
  let fixture: ComponentFixture<AddTerminalComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      ...componentTestModule(),
      
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AddTerminalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
