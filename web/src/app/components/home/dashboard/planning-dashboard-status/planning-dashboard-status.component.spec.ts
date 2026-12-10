import {componentTestModule} from '../../../../component-test-module';
import {waitForAsync, ComponentFixture, TestBed} from '@angular/core/testing';

import {PlanningDashboardStatusComponent} from './planning-dashboard-status.component';

describe('PlanningDashboardStatusComponent', () => {
  let component: PlanningDashboardStatusComponent;
  let fixture: ComponentFixture<PlanningDashboardStatusComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      ...componentTestModule(),
      
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PlanningDashboardStatusComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
