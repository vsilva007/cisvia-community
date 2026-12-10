import {CalendarComponent} from './calendar.component';

describe('CalendarComponent', () => {
  it('keeps overlapping assignments in the correct driver column', () => {
    const calendar = new CalendarComponent();
    calendar.day = new Date(2030, 0, 7);
    const event = {id: 'a', resourceId: 'north', title: 'Orden', start: new Date(2030, 0, 7, 8), end: new Date(2030, 0, 7, 10), backgroundColor: 'green'};
    calendar.events = [event, {...event, id: 'b'}, {...event, id: 'c', resourceId: 'south'}];
    calendar.ngOnChanges();
    expect(calendar.entries.get('north/16')?.map(e => e.id)).toEqual(['a', 'b']);
    expect(calendar.entries.get('south/16')?.length).toBe(1);
  });

  it('selects the driver and local half-hour', () => {
    const calendar = new CalendarComponent();
    calendar.day = new Date(2030, 0, 7);
    const driver = {id: 'north', title: 'Conductor'};
    spyOn(calendar.selectSlot, 'emit');
    calendar.choose(driver, 17);
    expect(calendar.selectSlot.emit).toHaveBeenCalledWith({resource: driver, dateStr: new Date(2030, 0, 7, 8, 30).toISOString()});
  });
});
