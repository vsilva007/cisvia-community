import {Injectable} from '@angular/core';
import {UntypedFormGroup} from '@angular/forms';
import {MatDialog} from '@angular/material/dialog';
import {FindLocationComponent} from '../dialog/find-location/find-location.component';

@Injectable({providedIn: 'root'})
export class LocationPickerService {
  constructor(private dialog: MatDialog) {}

  select(form: UntypedFormGroup, errors?: Record<string, {error: boolean; errorTag: string}>) {
    return this.dialog.open(FindLocationComponent, {
      width: '960px', maxWidth: '96vw', maxHeight: '94vh', autoFocus: false,
      data: form.getRawValue()
    }).afterClosed().subscribe(result => {
      if (!result) return;
      const values = {address: result.name, latitude: result.latitude, longitude: result.longitude};
      Object.entries(values).forEach(([field, value]) => {
        const control = form.get(field);
        if (control) { control.setValue(value); control.markAsDirty(); control.updateValueAndValidity(); }
      });
      if (form.get('name') && !form.get('name').value) form.get('name').setValue(result.name);
      ['name', 'address', 'latitude', 'longitude'].forEach(field => {
        if (errors?.[field] && form.get(field)?.value !== '' && form.get(field)?.value != null) errors[field] = {error: false, errorTag: ''};
      });
    });
  }
}
