import {Component, OnInit} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {UntypedFormBuilder} from '@angular/forms';
import {Provider} from '../../../model/provider.model';
import {ToastrService} from 'ngx-toastr';
import {ProviderService} from '../../../services/provider.service';
import {Location as BrowserLocation} from '@angular/common';
import {AuthorizationService} from '../../../services/authorization.service';
import {MatDialog, MatDialogConfig} from '@angular/material/dialog';
import {ViewTerminalComponent} from '../../terminal/view-terminal/view-terminal.component';
import {Terminal} from '../../../model/terminal.model';
import {TranslateService} from '@ngx-translate/core';

@Component({
  standalone: false,
  selector: 'app-view-provider',
  templateUrl: './view-provider.component.html',
  styleUrls: ['./view-provider.component.css']
})
export class ViewProviderComponent implements OnInit {

  terminals: Terminal[] = [];
  provider: Provider;

  loading: boolean = true;

  constructor(
    private translate: TranslateService,
    private toastr: ToastrService,
    private route: ActivatedRoute,
    private router: Router,
    private dialog: MatDialog,
    private location: BrowserLocation,
    private authorizationService: AuthorizationService,
    private formBuilder: UntypedFormBuilder,
    private providerService: ProviderService,
  ) {
    this.loading = true;
    this.translate.setDefaultLang(this.authorizationService.getLanguage());
  }

  ngOnInit() {
    this.route.params.subscribe(
      params => {
        this.providerService.getById({id: params['id']}).subscribe(provider => {
          this.provider = provider,
            this.terminals = this.provider.terminals.sort((a, b) => {
              return b.updated - a.updated;
            });
          this.loading = false;
        });
      });
  }

  cancel() {
    this.location.back();
  }

  showTerminalInformation(terminal: Terminal) {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.disableClose = false;
    dialogConfig.autoFocus = true;
    dialogConfig.width = '85em';
    dialogConfig.data = {
      terminalId: terminal.id,
    };

    this.dialog.open(ViewTerminalComponent, dialogConfig);
  }

}
