import {componentTestModule} from '../../component-test-module';
import {waitForAsync, ComponentFixture, TestBed} from '@angular/core/testing';

import {PlanningDetailsAndActionsComponent} from './planning-details-and-actions.component';

describe('PlanningDetailsAndActionsComponent', () => {
  let component: PlanningDetailsAndActionsComponent;
  let fixture: ComponentFixture<PlanningDetailsAndActionsComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      ...componentTestModule(),
      
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PlanningDetailsAndActionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
