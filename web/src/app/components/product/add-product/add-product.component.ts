import {Component, OnInit} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {UntypedFormBuilder, UntypedFormGroup, Validators} from '@angular/forms';
import {ToastrService} from 'ngx-toastr';
import {Location as BrowserLocation} from '@angular/common';
import {AuthorizationService} from '../../../services/authorization.service';
import {ProductService} from '../../../services/product.service';
import {Product} from '../../../model/product.model';
import {TranslateService} from '@ngx-translate/core';

@Component({
  standalone: false,
  selector: 'app-add-product',
  templateUrl: './add-product.component.html',
  styleUrls: ['./add-product.component.css']
})
export class AddProductComponent implements OnInit {

  public form: UntypedFormGroup;
  public serverError: any;
  public errors = {
    name: {error: false, errorTag: ''}
  };

  loading = true;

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
      name: ['', Validators.required],
    });
    this.loading = false;
  }

  resetForm() {
    this.form.controls['name'].setValue('');
    this.errors = {
      name: {error: false, errorTag: ''},
    };
  }

  public submitForm() {
    this.errors = {
      name: {error: false, errorTag: ''}
    };
    if (this.form.valid) {
      this.productService.add(this.form.value).subscribe(
        product => this.returnToProducts(product),
        error => !error?.notified && this.toastr.error('Product has not been created')
      );
    } else {
      if (!this.form.controls['name'].valid) {
        this.errors.name = {error: true, errorTag: 'FIELD_REQUIRED'};
      }
    }
  }

  private returnToProducts(product: Product) {
    this.toastr.success('Product ' + product.fid + ' has successfuly been created.');
    this.router.navigate(['/products']);
  }

  cancel() {
    this.location.back();
  }

  revalidateField(field: string) {
    this.errors[field] = {error: true, errorTag: ''};
  }

}
