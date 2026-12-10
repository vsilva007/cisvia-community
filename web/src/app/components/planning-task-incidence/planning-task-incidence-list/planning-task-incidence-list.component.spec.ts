import {componentTestModule} from '../../../component-test-module';
import {waitForAsync, ComponentFixture, TestBed} from '@angular/core/testing';

import {PlanningTaskIncidenceListComponent} from './planning-task-incidence-list.component';

describe('PlanningTaskIncidenceListComponent', () => {
  let component: PlanningTaskIncidenceListComponent;
  let fixture: ComponentFixture<PlanningTaskIncidenceListComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      ...componentTestModule(),
      
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PlanningTaskIncidenceListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
