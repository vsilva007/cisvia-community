import {Component, OnInit} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {Product} from '../../../model/product.model';
import {UntypedFormBuilder, UntypedFormGroup, Validators} from '@angular/forms';
import {ToastrService} from 'ngx-toastr';
import {Location as BrowserLocation} from '@angular/common';
import {ProductService} from '../../../services/product.service';
import {AuthorizationService} from '../../../services/authorization.service';
import {TranslateService} from '@ngx-translate/core';

@Component({
  standalone: false,
  selector: 'app-edit-product',
  templateUrl: './edit-product.component.html',
  styleUrls: ['./edit-product.component.css']
})
export class EditProductComponent implements OnInit {

  public form: UntypedFormGroup;
  public serverError: any;
  public errors = {
    name: {error: false, errorTag: ''}
  };

  public product: Product;

  loading: boolean = true;

  constructor(
    private translate: TranslateService,
    private toastr: ToastrService,
    private route: ActivatedRoute,
    private router: Router,
    private location: BrowserLocation,
    private authorizationService: AuthorizationService,
    private formBuilder: UntypedFormBuilder,
    private productService: ProductService,
  ) {
    this.loading = true;
    this.translate.setDefaultLang(this.authorizationService.getLanguage());
  }

  ngOnInit() {
    this.form = this.formBuilder.group({
      id: ['', Validators.required],
      name: ['', Validators.required],
    });
    this.route.params.subscribe(
      params => {
        this.productService.getById({id: params['id']}).subscribe(product => {
          this.product = product,
            this.loading = false;
          this.resetForm();
        });
      });
  }

  resetForm() {
    this.form.controls['id'].setValue(this.product.id);
    this.form.controls['name'].setValue(this.product.name);
    this.errors = {
      name: {error: false, errorTag: ''},
    };
  }

  public submitForm() {
    this.errors = {
      name: {error: false, errorTag: ''}
    };
    if (this.form.valid) {
      this.productService.update(this.createProduct()).subscribe(
        product => this.returnToProducts(product),
        error => !error?.notified && this.toastr.error('Product has not been updated')
      );
    } else {
      if (!this.form.controls['name'].valid) {
        this.errors.name = {error: true, errorTag: 'FIELD_REQUIRED'};
      }
    }
  }

  private createProduct(): Product {
    let product = {
      id: this.product.id,
      fid: this.product.fid,
      name: this.form.controls['name'].value
    };
    return product;
  }

  private returnToProducts(product: Product) {
    this.toastr.success('Product ' + product.fid + ' has successfuly been updated.');
    this.router.navigate(['/products']);
  }

  cancel() {
    this.location.back();
  }

  revalidateField(field: string) {
    this.errors[field] = {error: true, errorTag: ''};
  }
}
