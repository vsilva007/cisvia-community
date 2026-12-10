import {Component, Inject, OnInit} from '@angular/core';
import {Terminal} from '../../../model/terminal.model';
import {ActivatedRoute, Router} from '@angular/router';
import {UntypedFormBuilder} from '@angular/forms';
import {ToastrService} from 'ngx-toastr';
import {Location as BrowserLocation} from '@angular/common';
import {TerminalService} from '../../../services/terminal.service';
import {AuthorizationService} from '../../../services/authorization.service';
import {ViewLocationComponent} from '../../location/location/view-location/view-location.component';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog';
import {TranslateService} from '@ngx-translate/core';

@Component({
  standalone: false,
  selector: 'app-view-terminal',
  templateUrl: './view-terminal.component.html',
  styleUrls: ['./view-terminal.component.css']
})
export class ViewTerminalComponent implements OnInit {

  public terminal: Terminal;

  loading: boolean = true;
  data: any;
  showButtons: boolean = true;

  constructor(
    private translate: TranslateService,
    private dialogRef: MatDialogRef<ViewLocationComponent>,
    @Inject(MAT_DIALOG_DATA) data,
    private toastr: ToastrService,
    private route: ActivatedRoute,
    private router: Router,
    private location: BrowserLocation,
    private authorizationService: AuthorizationService,
    private formBuilder: UntypedFormBuilder,
    private terminalService: TerminalService,
  ) {
    this.loading = true;
    this.translate.setDefaultLang(this.authorizationService.getLanguage());
    this.data = data;
  }

  ngOnInit() {
    if (this.data.terminalId) {
      this.showButtons = false;
      this.getData(this.data.terminalId);
    } else {
      this.route.params.subscribe(
        params => {
          this.getData(params['id']);
        });
    }
  }

  private getData(id: string) {
    this.terminalService.getById({id: id}).subscribe(terminal => {
      this.terminal = terminal;
      this.loading = false;
    });
  }

  cancel() {
    this.location.back();
  }

  close() {
    this.dialogRef.close();
  }

}
