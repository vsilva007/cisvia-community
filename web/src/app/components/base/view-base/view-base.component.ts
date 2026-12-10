import {Component, OnInit} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {Location as BrowserLocation} from '@angular/common';
import {Base} from '../../../model/base.model';
import {UntypedFormBuilder} from '@angular/forms';
import {AuthorizationService} from '../../../services/authorization.service';
import {TranslateService} from '@ngx-translate/core';
import {ToastrService} from 'ngx-toastr';
import {forkJoin} from 'rxjs';
import {BaseService} from '../../../services/base.service';
import {LocationService} from '../../../services/location.service';
import {Location} from '../../../model/location.model';
import {User} from '../../../model/user.model';
import {UserService} from '../../../services/user.service';

@Component({
  standalone: false,
  selector: 'app-view-base',
  templateUrl: './view-base.component.html',
  styleUrls: ['./view-base.component.css']
})
export class ViewBaseComponent implements OnInit {

  loading: boolean = true;
  base: Base;
  users: User[] = [];
  scrolledUsers: User[] = [];
  filteredUsers: User[] = [];
  usersFilter = "";
  locationsFilter = "";
  locations: Location[] = [];
  scrolledLocations: Location[] = [];
  filteredLocations: Location[] = [];

  selectorUsers: string = '.user-panel';
  selectorLocations: string = '.location-panel';

  constructor(
    private translate: TranslateService,
    private toastr: ToastrService,
    private route: ActivatedRoute,
    private router: Router,
    private location: BrowserLocation,
    private authorizationService: AuthorizationService,
    private formBuilder: UntypedFormBuilder,
    private baseService: BaseService,
    private userService: UserService,
    private locationService: LocationService
  ) {
    this.loading = true;
    this.translate.setDefaultLang(this.authorizationService.getLanguage());
  }

  applyLocationsFilter(filterValue: string, key: string) {
    if (filterValue.length > 0 && key && !key.includes('Enter') && !key.includes('Escape')) {
      return;
    }
    if (key?.includes('Escape')) {
      filterValue = '';
    }
    filterValue = filterValue.trim(); // Remove whitespace
    filterValue = filterValue.toLowerCase(); // Datasource defaults to lowercase matches
    this.locationsFilter = filterValue;
    this.filterLocationsData(filterValue);
  }

  private filterLocationsData(filter: string) {
    setTimeout(() => {
      let res: Location[] = [];
      this.locations.forEach(location => {
        if (location.name && location.name.toLowerCase().includes(filter)) {
          res.push(location);
        } else if (location.client && location.client.name && location.client.name.toLowerCase().includes(filter)) {
          res.push(location);
        }
      });
      if (filter === '') {
        this.filteredLocations = [];
      } else {
        this.filteredLocations = res;
      }
      this.scrolledLocations = res.slice(0, this.scrolledLocations.length + 20);
    });
  }

  applyUsersFilter(filterValue: string, key: string) {
    if (filterValue.length > 0 && key && !key.includes('Enter') && !key.includes('Escape')) {
      return;
    }
    if (key?.includes('Escape')) {
      filterValue = '';
    }
    filterValue = filterValue.trim(); // Remove whitespace
    filterValue = filterValue.toLowerCase(); // Datasource defaults to lowercase matches
    this.usersFilter = filterValue;
    this.filterUsersData(filterValue);
  }

  private filterUsersData(filter: string) {
    setTimeout(() => {
      let res: User[] = [];
      this.users.forEach(user => {
        if (user.name && (user.name + ' ' + user.surname).toLowerCase().includes(filter)) {
          res.push(user);
        } else if (user.surname && user.surname.toLowerCase().includes(filter)) {
          res.push(user);
        }
      });
      if (filter === '') {
        this.filteredUsers = [];
      } else {
        this.filteredUsers = res;
      }
      this.scrolledUsers = res.slice(0, this.scrolledUsers.length + 20);
    });
  }

  ngOnInit() {
    this.route.params.subscribe(
      params => {
        forkJoin(
          this.baseService.getById({id: params['id']}),
          this.userService.getForBase({id: params['id']}),
          this.locationService.getForBase({id: params['id']})
        ).subscribe(data => {
          this.base = data[0];
          this.users = data[1];
          this.locations = data[2];
          this.scrolledUsers = this.users.slice(0, this.scrolledUsers.length + 20);
          this.scrolledLocations = this.locations.slice(0, this.scrolledLocations.length + 20);
          this.loading = false;
        });
      });
  }

  cancel() {
    this.location.back();
  }

  goToEditUser(user: User) {
    this.router.navigate(['/users/' + user.id + '/edit']);
  }

  goToEditLocation(location: Location) {
    this.router.navigate(['/locations/' + location.id + '/edit']);
  }

  onScrollLocations() {
    if (this.locationsFilter) {
      this.scrolledLocations = this.filteredLocations.slice(0, this.scrolledLocations.length + 20);
    } else {
      this.scrolledLocations = this.locations.slice(0, this.scrolledLocations.length + 20);
    }
  }

  onScrollUsers() {
    if (this.usersFilter) {
      this.scrolledUsers = this.filteredUsers.slice(0, this.scrolledUsers.length + 20);
    } else {
      this.scrolledUsers = this.users.slice(0, this.scrolledUsers.length + 20);
    }
  }
}
