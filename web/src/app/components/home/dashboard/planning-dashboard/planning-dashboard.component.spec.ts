import {componentTestModule} from '../../../../component-test-module';
import {waitForAsync, ComponentFixture, TestBed} from '@angular/core/testing';

import {PlanningDashboardComponent} from './planning-dashboard.component';

describe('PlanningDashboardComponent', () => {
  let component: PlanningDashboardComponent;
  let fixture: ComponentFixture<PlanningDashboardComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      ...componentTestModule(),
      
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PlanningDashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
