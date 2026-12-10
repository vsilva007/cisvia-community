import {componentTestModule} from '../../../component-test-module';
import {waitForAsync, ComponentFixture, TestBed} from '@angular/core/testing';

import {ViewChargeOrderComponent} from './view-charge-order.component';

describe('ViewChargeOrderComponent', () => {
  let component: ViewChargeOrderComponent;
  let fixture: ComponentFixture<ViewChargeOrderComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      ...componentTestModule(),
      
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ViewChargeOrderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
