import {Component, Inject, OnInit} from '@angular/core';
import {Location} from '../../../model/location.model';
import {ToastrService} from 'ngx-toastr';
import {UntypedFormBuilder, UntypedFormGroup, Validators} from '@angular/forms';
import {AuthorizationService} from '../../../services/authorization.service';
import {Client} from '../../../model/client.model';
import {CommonUtils} from '../../../common/common.utils';
import {ActivatedRoute, Router} from '@angular/router';
import {Location as BrowserLocation} from '@angular/common';
import {Product} from '../../../model/product.model';
import {Constants} from '../../../common/constants';
import {AttachLocationComponent} from '../../../dialog/attach-location/attach-location.component';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog';
import {MatAutocompleteSelectedEvent} from '@angular/material/autocomplete';
import {TranslateService} from '@ngx-translate/core';
import {Observable} from 'rxjs';
import {map, startWith} from 'rxjs/operators';
import {OrderClient} from '../../../model/orderClient.model';

@Component({
  standalone: false,
  selector: 'app-edit-order-client',
  templateUrl: './edit-order-client.component.html',
  styleUrls: ['./edit-order-client.component.css']
})
export class EditOrderClientComponent implements OnInit {

  constants = Constants;
  formatTimestampToDateTime = CommonUtils.formatTimestampToDateTime;

  public form: UntypedFormGroup;
  public serverError: any;
  public errors = {
    client: {error: false, errorTag: ''},
    location: {error: false, errorTag: ''},
    quantity: {error: false, errorTag: ''},
  };

  public products: Product[] = [];
  public quantities: number[] = [];
  public clients: Client[] = [];
  public locations: Location[] = [];
  public allPermittedLocations: Location[] = [];
  filteredClients: Observable<Client[]>;
  private current: OrderClient;

  loading: boolean = true;

  constructor(
    private translate: TranslateService,
    private dialogRef: MatDialogRef<AttachLocationComponent>,
    @Inject(MAT_DIALOG_DATA) data,
    private toastr: ToastrService,
    private route: ActivatedRoute,
    private router: Router,
    private location: BrowserLocation,
    private authorizationService: AuthorizationService,
    private formBuilder: UntypedFormBuilder,
  ) {
    this.loading = true;
    this.translate.setDefaultLang(this.authorizationService.getLanguage());
    this.products = data.products;
    this.quantities = Array(this.products.length).fill(0);
    this.clients = data.clients;
    this.current = data.current;
    this.allPermittedLocations = data.locations;
  }

  ngOnInit() {
    this.form = this.formBuilder.group({
      client: ['', Validators.required],
      location: ['', Validators.required]
    });

    this.filteredClients = this.form.controls['client'].valueChanges
      .pipe(
        startWith(''),
        map(name => name.length >= 3 ? this._filter(name) : this.clients.slice(0, 20))
      );

    this.resetForm();
    this.loading = false;
  }

  private _filter(client: string | Client): Client[] {
    const filterValue = typeof client === 'string' ? client.toLowerCase() : client.name.toLowerCase();
    let res = this.clients.filter(option => option.name.toLowerCase().indexOf(filterValue) >= 0);
    return res.slice(0, 20);
  }

  resetForm() {
    let client = this.clients.find(c => c.id === this.current.client.id);
    this.loadLocationsForClient(client.id);
    this.form.controls['client'].setValue(client);
    this.form.controls['location'].setValue(this.current.location.id);
    this.resetQuantities();
    this.initErrors();
  }

  private initErrors() {
    this.errors = {
      client: {error: false, errorTag: ''},
      location: {error: false, errorTag: ''},
      quantity: {error: false, errorTag: ''},
    };
  }

  resetQuantities() {
    this.products.forEach((product, index) => {
      this.current.products.forEach(current => {
        if (product.id === current.product.id) {
          this.quantities[index] = current.quantity;
        }
      });
    });

  }

  private createOrderClient(): {} {
    return {
      id: undefined, // will be recreated in backend
      client: {id: this.form.controls['client'].value.id},
      location: {id: this.form.controls['location'].value},
      products: this.createProducts()
    };
  }

  private createProducts(): {}[] {
    let products: {}[] = [];
    this.quantities.forEach((q, index) => {
      if (q > 0) {
        products.push(
          {
            product: {id: this.products[index].id},
            quantity: q,
            matched: false,
            matchedQuantity: 0
          }
        );
      }
    });
    return products;
  }

  public submitForm() {
    this.initErrors();
    let valid: boolean = false;
    this.quantities.forEach(q => {
      if (q > 0) {
        valid = true;
        return;
      }
    });
    if (this.form.valid && valid) {
      this.dialogRef.close(this.createOrderClient());
    } else {
      if (!this.form.controls['client'].valid) {
        this.errors.client = {error: true, errorTag: 'FIELD_REQUIRED'};
      }
      if (!this.form.controls['location'].valid) {
        this.errors.location = {error: true, errorTag: 'FIELD_REQUIRED'};
      }
      if (!valid) {
        this.errors.quantity = {error: true, errorTag: 'FIELD_REQUIRED'};
      }
    }
  }

  cancel() {
    this.dialogRef.close();
  }

  revalidateField(field: string) {
    this.errors[field] = {error: true, errorTag: ''};
  }

  loadLocationsForClient(event: MatAutocompleteSelectedEvent | string) {
    let id: string;
    if (event instanceof MatAutocompleteSelectedEvent) {
      id = event.option.value.id;
    } else {
      id = event;
    }

    let client: Client = this.clients.find(client => client.id === id);
    if (!client) {
      return;
    }
    this.locations = client.locations.filter(loc => {
      if (-1 !== this.allPermittedLocations.findIndex(all => all.id === loc.id)) {
        return loc;
      }
    });
  }

  quantityChange(i, event) {
    this.quantities[i] = +event.srcElement.value;
  }

  displayFn(client?: Client): string | undefined {
    return client ? client.name : undefined;
  }
}
