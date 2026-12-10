import {Component, OnInit} from '@angular/core';
import {Role} from '../../../model/role.model';
import {forkJoin} from 'rxjs';
import {User} from '../../../model/user.model';
import {Location} from '@angular/common';
import {AuthorizationService} from '../../../services/authorization.service';
import {RoleService} from '../../../services/role.service';
import {UntypedFormBuilder} from '@angular/forms';
import {UserService} from '../../../services/user.service';
import {ToastrService} from 'ngx-toastr';
import {ActivatedRoute, Router} from '@angular/router';
import {TranslateService} from '@ngx-translate/core';
import {Constants} from '../../../common/constants';

@Component({
  standalone: false,
  selector: 'app-view-user',
  templateUrl: './view-user.component.html',
  styleUrls: ['./view-user.component.css']
})
export class ViewUserComponent implements OnInit {

  constants = Constants;

  showPassword = false;
  loading = true;

  roles: Role[];
  user: User;

  constructor(
    private translate: TranslateService,
    private toastr: ToastrService,
    private route: ActivatedRoute,
    private router: Router,
    private location: Location,
    private authorizationService: AuthorizationService,
    private formBuilder: UntypedFormBuilder,
    private userService: UserService,
    private roleService: RoleService
  ) {
    this.loading = true;
    this.translate.setDefaultLang(this.authorizationService.getLanguage());
  }

  ngOnInit() {
    this.route.params.subscribe(
      params => {
        forkJoin(
          this.userService.getById({id: params['id']}),
          this.roleService.get()
        ).subscribe(data => {
          this.user = data[0];
          this.roles = data[1];
          this.loading = false;
        });
      }
    );
  }

  cancel() {
    this.location.back();
  }

}
