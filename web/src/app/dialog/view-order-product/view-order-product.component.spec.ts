import {componentTestModule} from '../../component-test-module';
import {waitForAsync, ComponentFixture, TestBed} from '@angular/core/testing';

import {ViewOrderProductComponent} from './view-order-product.component';

describe('ViewOrderProductComponent', () => {
  let component: ViewOrderProductComponent;
  let fixture: ComponentFixture<ViewOrderProductComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      ...componentTestModule(),
      
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ViewOrderProductComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
