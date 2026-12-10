import {componentTestModule} from '../../../component-test-module';
import {waitForAsync, ComponentFixture, TestBed} from '@angular/core/testing';

import {ScheduleV2Component} from './schedule-v2.component';
import {PlanningService} from '../../../services/planning.service';
import {Subject} from 'rxjs';
import {Planning} from '../../../model/planning.model';

describe('ScheduleV2Component', () => {
  let component: ScheduleV2Component;
  let fixture: ComponentFixture<ScheduleV2Component>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      ...componentTestModule(),
      
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ScheduleV2Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('cancels an older day request when navigating again', () => {
    const first = new Subject<Planning[]>();
    const second = new Subject<Planning[]>();
    spyOn(TestBed.inject(PlanningService), 'getForUser').and.returnValues(first, second);
    component.selectCalendarDate('2026-09-21');
    expect(first.observed).toBeTrue();
    component.selectCalendarDate('2026-09-22');
    expect(first.observed).toBeFalse();
    expect(second.observed).toBeTrue();
    second.next([]);
    expect(component.calendarLoading).toBeFalse();
    expect(component.currentCalendarDay.getDate()).toBe(22);
    fixture.destroy();
    expect(second.observed).toBeFalse();
  });
});
