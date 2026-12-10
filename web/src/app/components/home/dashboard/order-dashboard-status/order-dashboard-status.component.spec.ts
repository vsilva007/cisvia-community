import {componentTestModule} from '../../../../component-test-module';
import {waitForAsync, ComponentFixture, TestBed} from '@angular/core/testing';

import {OrderDashboardStatusComponent} from './order-dashboard-status.component';

describe('OrderDashboardStatusComponent', () => {
  let component: OrderDashboardStatusComponent;
  let fixture: ComponentFixture<OrderDashboardStatusComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      ...componentTestModule(),
      
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(OrderDashboardStatusComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
