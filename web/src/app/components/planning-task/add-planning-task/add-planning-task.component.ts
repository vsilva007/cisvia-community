import {Component, OnInit} from '@angular/core';
import {Cae} from '../../../model/cae.model';
import {AuthorizationService} from '../../../services/authorization.service';
import {MatAutocompleteSelectedEvent} from '@angular/material/autocomplete';
import {MatDialog} from '@angular/material/dialog';
import {TerminalService} from '../../../services/terminal.service';
import {Product} from '../../../model/product.model';
import {Terminal} from '../../../model/terminal.model';
import {ClientService} from '../../../services/client.service';
import {Constants} from '../../../common/constants';
import {ProductService} from '../../../services/product.service';
import {TranslateService} from '@ngx-translate/core';
import {Client} from '../../../model/client.model';
import {ActivatedRoute, Router} from '@angular/router';
import {UntypedFormBuilder, UntypedFormGroup, Validators} from '@angular/forms';
import {LocationService} from '../../../services/location.service';
import {forkJoin} from 'rxjs';
import {Observable} from 'rxjs';
import {Location} from '../../../model/location.model';
import {User} from '../../../model/user.model';
import {ToastrService} from 'ngx-toastr';
import {CaeService} from '../../../services/cae.service';
import {Location as BrowserLocation} from '@angular/common';
import {PlanningTask} from '../../../model/planningTask.model';
import {map, startWith} from 'rxjs/operators';
import {PlanningTaskService} from '../../../services/planningTask.service';
import {Planning} from '../../../model/planning.model';
import {PlanningService} from '../../../services/planning.service';
import {Order} from '../../../model/order.model';
import {OrderService} from '../../../services/order.service';

@Component({
  standalone: false,
  selector: 'app-add-planning-task',
  templateUrl: './add-planning-task.component.html',
  styleUrls: ['./add-planning-task.component.css']
})
export class AddPlanningTaskComponent implements OnInit {

  constants = Constants;
  public user: User;

  public form: UntypedFormGroup;
  public serverError: any;
  public errors = {
    // type: {error: false, errorTag: ''},
    client: {error: false, errorTag: ''},
    location: {error: false, errorTag: ''},
    // terminal: {error: false, errorTag: ''},
    // cae: {error: false, errorTag: ''},
    product: {error: false, errorTag: ''},
    quantity: {error: false, errorTag: ''}
  };

  // public types: {id: number, name: string}[] = new Array();
  public caes: Cae[] = [];
  public terminals: Terminal[] = [];
  public products: Product[] = [];
  public clients: Client[] = [];
  public locations: Location[] = [];
  public allPermittedLocations: Location[] = [];
  private order: Order;
  filteredClients: Observable<Client[]>;
  planningTask: any;
  planningId: string;
  planning: Planning;

  loading = true;

  constructor(
    private translate: TranslateService,
    private toastr: ToastrService,
    private route: ActivatedRoute,
    private router: Router,
    private dialog: MatDialog,
    private location: BrowserLocation,
    private authorizationService: AuthorizationService,
    private formBuilder: UntypedFormBuilder,
    private planningTaskService: PlanningTaskService,
    private caeService: CaeService,
    private terminalService: TerminalService,
    private productService: ProductService,
    private clientService: ClientService,
    private locationService: LocationService,
    private planningService: PlanningService,
    private orderService: OrderService
  ) {
    this.loading = true;
    this.translate.setDefaultLang(this.authorizationService.getLanguage());
  }

  ngOnInit() {
    this.user = this.authorizationService.getCurrentUser();
    this.form = this.formBuilder.group({
      // type: [''],
      client: ['', Validators.required],
      location: ['', Validators.required],
      // terminal: [''],
      // cae: [''],
      product: ['', Validators.required],
      quantity: ['', Validators.required]
    });
    this.route.params.subscribe(
      params => {
        this.planningId = params['id'];
        forkJoin(
          // this.caeService.get(),
          // this.terminalService.get(),
          this.planningService.getById({id: this.planningId}),
          this.productService.get(),
          this.clientService.getForUser({userId: this.user.id}),
          this.locationService.getForUser({userId: this.user.id}),
        ).subscribe(data => {
          // this.caes = data[0];
          // this.terminals = data[1];
          this.planning = data[0];
          this.products = data[1];
          this.clients = data[2];
          this.locations = data[3];
          this.filteredClients = this.form.controls['client'].valueChanges
            .pipe(
              startWith(''),
              map(name => name ? this._filter(name) : this.clients.slice())
            );
          this.allPermittedLocations = this.locations;
          // this.createPlanningTaskTypes();
          this.orderService.getById({id: this.planning.order.id}).subscribe(order => {
            this.order = order;
            this.evaluatePermittedProducts();
          });

          this.loading = false;
        });
      });
  }

  private _filter(client: string | Client): Client[] {
    const filterValue = typeof client === 'string' ? client.toLowerCase() : client.name.toLowerCase();
    return this.clients.filter(option => option.name.toLowerCase().indexOf(filterValue) >= 0);
  }

  // private createPlanningTaskTypes() {
  //   this.types.push({id: PlanningTask.TYPE_LOAD, name: CommonUtils.getTranslation(this.translate, 'TASK_LOAD')});
  //   this.types.push({id: PlanningTask.TYPE_UNLOAD, name: CommonUtils.getTranslation(this.translate, 'TASK_UNNLOAD')});
  // }

  private evaluatePermittedProducts() {
    const productArray: Product[] = [];

    this.order.clients.forEach(orderClient => {
      const res: Product[] = this.products.filter(product => -1 !== orderClient.products.findIndex(orderProduct => product.id === orderProduct.product.id));
      res.forEach(p => {
        if (-1 === productArray.findIndex(p2 => p.id === p2.id)) {
          productArray.push(p);
        }
      });

    });

    this.products = productArray;
  }

  resetForm() {
    this.form.controls['client'].setValue('');
    this.form.controls['location'].setValue('');
    this.form.controls['product'].setValue('');
    this.form.controls['quantity'].setValue('');
    this.initErrors();
  }

  private initErrors() {
    this.errors = {
      // type: {error: false, errorTag: ''},
      client: {error: false, errorTag: ''},
      location: {error: false, errorTag: ''},
      // terminal: {error: false, errorTag: ''},
      // cae: {error: false, errorTag: ''},
      product: {error: false, errorTag: ''},
      quantity: {error: false, errorTag: ''}
    };
  }

  private createPlanningTask() {
    this.planningTask = {
      id: undefined,
      fid: undefined,
      planning: {id: this.planningId},
      type: PlanningTask.TYPE_UNLOAD,
      client: {id: this.form.controls['client'].value.id},
      location: {id: this.form.controls['location'].value},
      product: {id: this.form.controls['product'].value},
      quantity: this.form.controls['quantity'].value
    };
  }

  public submitForm() {
    this.initErrors();
    if (this.form.valid) {
      this.createPlanningTask();
      this.planningTaskService.add(this.planningTask).subscribe(
        planningTask => this.returnToPlanningTasks(planningTask),
        error => !error?.notified && this.toastr.error('Task has not been created')
      );
    } else {
      if (!this.form.controls['client'].valid) {
        this.errors.client = {error: true, errorTag: 'FIELD_REQUIRED'};
      }
      if (!this.form.controls['location'].valid) {
        this.errors.location = {error: true, errorTag: 'FIELD_REQUIRED'};
      }
      if (!this.form.controls['product'].valid) {
        this.errors.product = {error: true, errorTag: 'FIELD_REQUIRED'};
      }
      if (!this.form.controls['quantity'].valid) {
        this.errors.quantity = {error: true, errorTag: 'FIELD_REQUIRED'};
      }
    }
  }

  private returnToPlanningTasks(planningTask: PlanningTask) {
    this.toastr.success('Task ' + planningTask.fid + ' has successfuly been created.');
    this.router.navigate(['/tasks/' + this.planningId], {queryParams: {fid: this.planning.fid}});
  }

  cancel() {
    this.location.back();
  }

  revalidateField(field: string) {
    this.errors[field] = {error: true, errorTag: ''};
  }

  loadLocationsForClient(event: MatAutocompleteSelectedEvent) {
    const client: Client = this.clients.find(c => c.id === event.option.value.id);
    if (!client) {
      return;
    }
    this.locations = client.locations.filter(loc => {
      if (-1 !== this.allPermittedLocations.findIndex(all => all.id === loc.id)) {
        return loc;
      }
    });
  }

  displayFn(client?: Client): string | undefined {
    return client ? client.name : undefined;
  }
}
