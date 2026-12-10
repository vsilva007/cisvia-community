import {Component, OnInit} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {ToastrService} from 'ngx-toastr';
import {UntypedFormBuilder} from '@angular/forms';
import {Location as BrowserLocation} from '@angular/common';
import {AuthorizationService} from '../../../services/authorization.service';
import {CaeService} from '../../../services/cae.service';
import {Cae} from '../../../model/cae.model';
import {TranslateService} from '@ngx-translate/core';

@Component({
  standalone: false,
  selector: 'app-view-cae',
  templateUrl: './view-cae.component.html',
  styleUrls: ['./view-cae.component.css']
})
export class ViewCaeComponent implements OnInit {

  public cae: Cae;

  loading: boolean = true;

  constructor(
    private translate: TranslateService,
    private toastr: ToastrService,
    private route: ActivatedRoute,
    private router: Router,
    private location: BrowserLocation,
    private authorizationService: AuthorizationService,
    private formBuilder: UntypedFormBuilder,
    private caeService: CaeService,
  ) {
    this.loading = true;
    this.translate.setDefaultLang(this.authorizationService.getLanguage());
  }

  ngOnInit() {
    this.route.params.subscribe(
      params => {
        this.caeService.getById({id: params['id']}).subscribe(cae => {
          this.cae = cae,
            this.loading = false;
        });
      });
  }

  cancel() {
    this.location.back();
  }

}
