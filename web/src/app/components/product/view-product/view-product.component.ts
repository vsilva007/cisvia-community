import {Component, OnInit} from '@angular/core';
import {Product} from '../../../model/product.model';
import {ActivatedRoute, Router} from '@angular/router';
import {UntypedFormBuilder} from '@angular/forms';
import {ToastrService} from 'ngx-toastr';
import {Location as BrowserLocation} from '@angular/common';
import {ProductService} from '../../../services/product.service';
import {AuthorizationService} from '../../../services/authorization.service';
import {TranslateService} from '@ngx-translate/core';

@Component({
  standalone: false,
  selector: 'app-view-product',
  templateUrl: './view-product.component.html',
  styleUrls: ['./view-product.component.css']
})
export class ViewProductComponent implements OnInit {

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
    this.route.params.subscribe(
      params => {
        this.productService.getById({id: params['id']}).subscribe(product => {
          this.product = product,
            this.loading = false;
        });
      });
  }

  cancel() {
    this.location.back();
  }
}
