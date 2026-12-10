import {componentTestModule} from '../../component-test-module';
import {waitForAsync, ComponentFixture, TestBed} from '@angular/core/testing';

import {ModifyPlanningComponent} from './modify-planning.component';

describe('ModifyPlanningComponent', () => {
  let component: ModifyPlanningComponent;
  let fixture: ComponentFixture<ModifyPlanningComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      ...componentTestModule(),
      
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ModifyPlanningComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
