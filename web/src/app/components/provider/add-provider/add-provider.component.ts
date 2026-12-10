import {Component, OnInit} from '@angular/core';
import {Location as BrowserLocation} from '@angular/common';
import {AuthorizationService} from '../../../services/authorization.service';
import {UntypedFormBuilder, UntypedFormGroup, Validators} from '@angular/forms';
import {ToastrService} from 'ngx-toastr';
import {ActivatedRoute, Router} from '@angular/router';
import {ProviderService} from '../../../services/provider.service';
import {Provider} from '../../../model/provider.model';
import {Terminal} from '../../../model/terminal.model';
import {User} from '../../../model/user.model';
import {CommonUtils} from '../../../common/common.utils';
import {Constants} from '../../../common/constants';
import {MatDialog, MatDialogConfig} from '@angular/material/dialog';
import {ViewTerminalComponent} from '../../terminal/view-terminal/view-terminal.component';
import {AddTerminalComponent} from '../../terminal/add-terminal/add-terminal.component';
import {AttachTerminalComponent} from '../../../dialog/attach-terminal/attach-terminal.component';
import {TerminalService} from '../../../services/terminal.service';
import {TranslateService} from '@ngx-translate/core';

@Component({
  standalone: false,
  selector: 'app-add-provider',
  templateUrl: './add-provider.component.html',
  styleUrls: ['./add-provider.component.css']
})
export class AddProviderComponent implements OnInit {

  hasPermission = CommonUtils.hasPermission;
  constants = Constants;
  public user: User;

  public form: UntypedFormGroup;
  public serverError: any;
  public errors = {
    providerCode: {error: false, errorTag: ''},
    name: {error: false, errorTag: ''},
  };

  loading = true;
  terminals: Terminal[] = [];
  allTerminals: Terminal[] = [];
  attachedTerminals: Terminal[] = [];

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
    private terminalService: TerminalService
  ) {
    this.loading = true;
    this.translate.setDefaultLang(this.authorizationService.getLanguage());
  }

  ngOnInit() {
    this.user = this.authorizationService.getCurrentUser();
    this.form = this.formBuilder.group({
      providerCode: ['', Validators.required],
      name: ['', Validators.required],
      clientCode: ['']
    });
    this.terminalService.get().subscribe(terminals => {
      this.allTerminals = terminals;
      this.loading = false;
    });
  }

  resetForm() {
    this.form.controls['providerCode'].setValue('');
    this.form.controls['name'].setValue('');
    this.form.controls['clientCode'].setValue('');
    this.terminals = [];
    this.attachedTerminals = [];
    this.errors = {
      providerCode: {error: false, errorTag: ''},
      name: {error: false, errorTag: ''},
    };
  }

  public submitForm() {
    this.errors = {
      providerCode: {error: false, errorTag: ''},
      name: {error: false, errorTag: ''},
    };
    if (this.form.valid) {
      const params = {
        name: this.form.controls['name'].value,
        providerCode: this.form.controls['providerCode'].value,
        clientCode: this.form.controls['clientCode'].value,
        terminals: this.joinedTerminals()
      };
      this.providerService.add(params).subscribe(
        provider => this.returnToProviders(provider),
        error => !error?.notified && this.toastr.error('Provider has not been created')
      );
    } else {
      if (!this.form.controls['name'].valid) {
        this.errors.name = {error: true, errorTag: 'FIELD_REQUIRED'};
      }
      if (!this.form.controls['providerCode'].valid) {
        this.errors.providerCode = {error: true, errorTag: 'FIELD_REQUIRED'};
      }
    }
  }

  private returnToProviders(provider: Provider) {
    this.toastr.success('Provider ' + provider.fid + ' has successfuly been created.');
    this.router.navigate(['/providers']);
  }

  cancel() {
    this.location.back();
  }

  revalidateField(field: string) {
    this.errors[field] = {error: true, errorTag: ''};
  }

  addTerminal() {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.disableClose = false;
    dialogConfig.autoFocus = true;
    dialogConfig.width = '85em';
    dialogConfig.data = {
      popup: true,
    };

    const reference = this.dialog.open(AddTerminalComponent, dialogConfig);

    reference.afterClosed().subscribe(
      params => {
        if (params) {
          this.terminals.push(
            new Terminal(
              undefined,
              undefined,
              params.name,
              params.address,
              params.latitude,
              params.longitude,
              params.propagateClientCode
            )
          );
        }
      }
    );
  }

  removeTerminal(terminal: Terminal) {
    const i: number = this.terminals.findIndex(t => t.name === terminal.name);
    if (i !== -1) {
      this.terminals.splice(i, 1);
    }
    const x: number = this.attachedTerminals.findIndex(t => t.name === terminal.name);
    if (x !== -1) {
      this.attachedTerminals.splice(x, 1);
    }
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

  attachTerminal() {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.disableClose = false;
    dialogConfig.autoFocus = true;
    dialogConfig.width = '85em';
    dialogConfig.data = {
      terminals: this.allTerminals,
      selectedTerminals: this.attachedTerminals
    };

    const reference = this.dialog.open(AttachTerminalComponent, dialogConfig);

    reference.afterClosed().subscribe(
      (terminals: Terminal[]) => {
        if (terminals) {
          this.attachedTerminals = [];
          terminals.forEach(t => {
            this.attachedTerminals.push(
              new Terminal(
                t.id,
                t.fid,
                t.name,
                t.address,
                t.latitude,
                t.longitude,
                t.propagateClientCode
              )
            );
          });
        }
      }
    );
  }

  joinedTerminals(): Terminal[] {
    return this.terminals.concat(this.attachedTerminals);
  }
}
