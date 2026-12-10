import {componentTestModule} from '../../component-test-module';
import {waitForAsync, ComponentFixture, TestBed} from '@angular/core/testing';

import {ConfirmPlanningQuantitiesComponent} from './confirm-planning-quantities.component';

describe('ConfirmPlanningQuantitiesComponent', () => {
  let component: ConfirmPlanningQuantitiesComponent;
  let fixture: ComponentFixture<ConfirmPlanningQuantitiesComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      ...componentTestModule(),
      
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ConfirmPlanningQuantitiesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
