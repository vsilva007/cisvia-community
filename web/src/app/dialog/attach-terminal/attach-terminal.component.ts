import {Component, Inject, OnInit, ViewChild} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog';
import {MatPaginator} from '@angular/material/paginator';
import {MatSort} from '@angular/material/sort';
import {MatTableDataSource} from '@angular/material/table';
import {SelectionModel} from '@angular/cdk/collections';
import {Terminal} from '../../model/terminal.model';

@Component({
  standalone: false,
  selector: 'app-attach-terminal',
  templateUrl: './attach-terminal.component.html',
  styleUrls: ['./attach-terminal.component.css']
})
export class AttachTerminalComponent implements OnInit {

  dataSource: MatTableDataSource<Terminal> = new MatTableDataSource<Terminal>();
  selection = new SelectionModel<Terminal>(true, []);
  selectedTerminals: Terminal[] = [];

  loading = true;

  constructor(
    private dialogRef: MatDialogRef<AttachTerminalComponent>,
    @Inject(MAT_DIALOG_DATA) data,
  ) {
    this.dataSource.data = data.terminals;
    this.selectedTerminals = data.selectedTerminals;
    this.dataSource.data.forEach(row => {
      this.selectedTerminals.forEach(selected => {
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
    this.selectedTerminals = [];
    this.dataSource.data.forEach(row => {
      if (this.selection.isSelected(row)) {
        this.selectedTerminals.push(row);
      }
    });
    this.dialogRef.close(
      this.selectedTerminals
    );
  }

  cancel() {
    this.dialogRef.close();
  }

}
