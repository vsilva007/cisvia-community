import {componentTestModule} from '../../component-test-module';
import {waitForAsync, ComponentFixture, TestBed} from '@angular/core/testing';

import {ConfirmChargeOrderAssignationComponent} from './confirm-charge-order-assignation.component';

describe('ConfirmChargeOrderAssignationComponent', () => {
  let component: ConfirmChargeOrderAssignationComponent;
  let fixture: ComponentFixture<ConfirmChargeOrderAssignationComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      ...componentTestModule(),
      
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ConfirmChargeOrderAssignationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
