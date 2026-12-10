import {Component, Inject, OnInit, ViewChild} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog';
import {MatPaginator} from '@angular/material/paginator';
import {MatSort} from '@angular/material/sort';
import {MatTableDataSource} from '@angular/material/table';
import {Location} from '../../model/location.model';
import {SelectionModel} from '@angular/cdk/collections';

@Component({
  standalone: false,
  selector: 'app-attach-location',
  templateUrl: './attach-location.component.html',
  styleUrls: ['./attach-location.component.css']
})
export class AttachLocationComponent implements OnInit {

  dataSource: MatTableDataSource<Location> = new MatTableDataSource<Location>();
  selection = new SelectionModel<Location>(true, []);
  selectedLocation: Location[] = [];

  loading = true;

  constructor(
    private dialogRef: MatDialogRef<AttachLocationComponent>,
    @Inject(MAT_DIALOG_DATA) data,
  ) {
    this.dataSource.data = data.locations;
    this.selectedLocation = data.selectedLocations;
    this.dataSource.data.forEach(row => {
      this.selectedLocation.forEach(selected => {
        if (row.id === selected.id) {
          this.selection.select(row);
        }
      });
    });
  }

  private paginator: MatPaginator;

  @ViewChild(MatPaginator, { static: false }) set matPaginator(mp: MatPaginator) {
    this.paginator = mp;
    this.setDataSourceAttributes();
  }

  private sort: MatSort;

  @ViewChild(MatSort, { static: false }) set matSort(ms: MatSort) {
    this.sort = ms;
    this.setDataSourceAttributes();
  }

  setDataSourceAttributes() {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
    if (this.paginator && this.sort) {
      this.applyFilter('');
    }
  }

  applyFilter(filterValue: string) {
    filterValue = filterValue.trim(); // Remove whitespace
    filterValue = filterValue.toLowerCase(); // Datasource defaults to lowercase matches
    this.dataSource.filter = filterValue;
  }

  ngOnInit() {
    this.loading = false;
  }

  /** Whether the number of selected elements matches the total number of rows. */
  isAllSelected() {
    const numSelected = this.selection.selected.length;
    const numRows = this.dataSource.data.length;
    return numSelected === numRows;
  }

  /** Selects all rows if they are not all selected; otherwise clear selection. */
  masterToggle() {
    this.isAllSelected() ?
      this.selection.clear() :
      this.dataSource.data.forEach(row => this.selection.select(row));
  }

  confirm() {
    this.selectedLocation = [];
    this.dataSource.data.forEach(row => {
      if (this.selection.isSelected(row)) {
        this.selectedLocation.push(row);
      }
    });
    this.dialogRef.close(
      this.selectedLocation
    );
  }

  cancel() {
    this.dialogRef.close();
  }

}
