import {Component, OnInit} from '@angular/core';
import {forkJoin} from 'rxjs';
import {Client} from '../../../model/client.model';
import {Location} from '../../../model/location.model';
import {Location as BrowserLocation} from '@angular/common';
import {ConstantService} from '../../../services/constant.service';
import {AuthorizationService} from '../../../services/authorization.service';
import {UntypedFormBuilder} from '@angular/forms';
import {ToastrService} from 'ngx-toastr';
import {ClientService} from '../../../services/client.service';
import {ActivatedRoute, Router} from '@angular/router';
import {Constant} from '../../../model/constant.model';
import {MatDialog, MatDialogConfig} from '@angular/material/dialog';
import {ViewLocationComponent} from '../../location/location/view-location/view-location.component';
import {TranslateService} from '@ngx-translate/core';

@Component({
  standalone: false,
  selector: 'app-view-client',
  templateUrl: './view-client.component.html',
  styleUrls: ['./view-client.component.css']
})
export class ViewClientComponent implements OnInit {

  clientTypes: Constant[] = [];
  locations: Location[] = [];
  client: Client;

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
    private clientService: ClientService,
    private constantService: ConstantService
  ) {
    this.loading = true;
    this.translate.setDefaultLang(this.authorizationService.getLanguage());
  }

  ngOnInit() {
    this.route.params.subscribe(
      params => {
        forkJoin(
          this.clientService.getById({id: params['id']}),
          this.constantService.get<Constant>('clientType'),
          this.constantService.get<Constant>('hoseType'),
        ).subscribe(data => {
          this.client = data[0],
            this.clientTypes = data[1],
            this.locations = this.client.locations.sort((a, b) => {
              return b.updated - a.updated;
            });
          this.loading = false;
        });
      });
  }

  cancel() {
    this.location.back();
  }

  showLocationInformation(location: Location) {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.disableClose = false;
    dialogConfig.autoFocus = true;
    dialogConfig.width = '85em';
    dialogConfig.data = {
      locationId: location.id,
    };

    this.dialog.open(ViewLocationComponent, dialogConfig);
  }
}
