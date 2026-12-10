import {Component, OnInit} from '@angular/core';
import {Role} from '../../../model/role.model';
import {Location} from '@angular/common';
import {AuthorizationService} from '../../../services/authorization.service';
import {RoleService} from '../../../services/role.service';
import {ToastrService} from 'ngx-toastr';
import {ActivatedRoute, Router} from '@angular/router';
import {TranslateService} from '@ngx-translate/core';

@Component({
  standalone: false,
  selector: 'app-view-role',
  templateUrl: './view-role.component.html',
  styleUrls: ['./view-role.component.css']
})
export class ViewRoleComponent implements OnInit {

  public role: Role;
  loading: boolean = true;

  constructor(
    private translate: TranslateService,
    private toastr: ToastrService,
    private route: ActivatedRoute,
    private router: Router,
    private location: Location,
    private authorizationService: AuthorizationService,
    private roleService: RoleService
  ) {
    this.loading = true;
    this.translate.setDefaultLang(this.authorizationService.getLanguage());
  }

  ngOnInit() {
    this.route.params.subscribe(
      params => {
        this.roleService.getById({id: params['id']}).subscribe(
          role => {
            this.role = role;
            this.loading = false;
          }
        );
      }
    );
  }

  cancel() {
    this.location.back();
  }
}
