import {Component, Inject, OnInit} from '@angular/core';
import {Location} from '../../../../model/location.model';
import {ConstantService} from '../../../../services/constant.service';
import {ToastrService} from 'ngx-toastr';
import {AuthorizationService} from '../../../../services/authorization.service';
import {UntypedFormBuilder} from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';
import {Location as BrowserLocation} from '@angular/common';
import {LocationService} from '../../../../services/location.service';
import {Constant} from '../../../../model/constant.model';
import {forkJoin} from 'rxjs';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog';
import {TranslateService} from '@ngx-translate/core';

@Component({
  standalone: false,
  selector: 'app-view-location',
  templateUrl: './view-location.component.html',
  styleUrls: ['./view-location.component.css']
})
export class ViewLocationComponent implements OnInit {

  hoseTypes: Constant[] = [];
  location: Location;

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
    private browserLocation: BrowserLocation,
    private authorizationService: AuthorizationService,
    private formBuilder: UntypedFormBuilder,
    private locationService: LocationService,
    private constantService: ConstantService
  ) {
    this.loading = true;
    this.translate.setDefaultLang(this.authorizationService.getLanguage());
    this.data = data;
  }

  ngOnInit() {
    if (this.data.locationId) {
      this.showButtons = false;
      this.getData(this.data.locationId);
    } else {
      this.route.params.subscribe(
        params => {
          this.getData(params['id']);
        }
      );
    }
  }

  private getData(id: string) {
    forkJoin(
      this.locationService.getById({id: id}),
      this.constantService.get<Constant>('hoseType'),
    ).subscribe(data => {
      this.location = data[0],
        this.hoseTypes = data[1],
        this.loading = false;
    });
  }

  cancel() {
    this.browserLocation.back();
  }

  close() {
    this.dialogRef.close();
  }
}
