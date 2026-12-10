import {componentTestModule} from '../../../component-test-module';
import {waitForAsync, ComponentFixture, TestBed} from '@angular/core/testing';

import {AddPlanningTaskIncidenceComponent} from './add-planning-task-incidence.component';

describe('AddPlanningTaskIncidenceComponent', () => {
  let component: AddPlanningTaskIncidenceComponent;
  let fixture: ComponentFixture<AddPlanningTaskIncidenceComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      ...componentTestModule(),
      
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AddPlanningTaskIncidenceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
