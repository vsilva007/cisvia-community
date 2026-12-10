import {componentTestModule} from '../../../../component-test-module';
import {waitForAsync, ComponentFixture, TestBed} from '@angular/core/testing';

import {ChargeOrderDashboardStatusComponent} from './charge-order-dashboard-status.component';

describe('ChargeOrderDashboardStatusComponent', () => {
  let component: ChargeOrderDashboardStatusComponent;
  let fixture: ComponentFixture<ChargeOrderDashboardStatusComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      ...componentTestModule(),
      
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ChargeOrderDashboardStatusComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
