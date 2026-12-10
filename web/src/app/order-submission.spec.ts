import {ComponentFixture, TestBed} from '@angular/core/testing';
import {Router} from '@angular/router';
import {Subject} from 'rxjs';
import {ToastrService} from 'ngx-toastr';
import {componentTestModule} from './component-test-module';
import {AddOrderComponent} from './components/order/add-order/add-order.component';
import {AddChargeOrderComponent} from './components/chargeOrder/add-charge-order/add-charge-order.component';
import {OrderService} from './services/order.service';
import {ChargeOrderService} from './services/charge-order.service';

for (const charge of [false, true]) {
  describe(charge ? 'Charge order submission' : 'Order submission', () => {
    let fixture: ComponentFixture<AddOrderComponent | AddChargeOrderComponent>;
    let component: AddOrderComponent | AddChargeOrderComponent;
    let add: jasmine.Spy;
    let navigate: jasmine.Spy;
    let error: jasmine.Spy;
    let requests: Subject<any>[];

    beforeEach(async () => {
      await TestBed.configureTestingModule(componentTestModule()).compileComponents();
      fixture = charge ? TestBed.createComponent(AddChargeOrderComponent) : TestBed.createComponent(AddOrderComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      if (component instanceof AddChargeOrderComponent) {
        component.chargeOrder = {code: 'TEST100', products: [], order: {id: 'linked'}};
      } else {
        component.order = {clients: []};
      }
      requests = [];
      const service = charge ? TestBed.inject(ChargeOrderService) : TestBed.inject(OrderService);
      add = spyOn(service, 'add').and.callFake(() => {
        const request = new Subject<any>();
        requests.push(request);
        return request;
      });
      navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
      error = spyOn(TestBed.inject(ToastrService), 'error');
    });

    it('saves once by default and ignores repeated confirmation while saving', () => {
      component.submitForm();
      component.submitForm();
      expect(add).toHaveBeenCalledTimes(1);
      expect(component.submitting).toBeTrue();
      requests[0].next({fid: 'TEST1'});
      requests[0].complete();
      expect(add).toHaveBeenCalledTimes(1);
      expect(navigate).toHaveBeenCalledTimes(1);
      expect(component.submitting).toBeFalse();
    });

    it('saves exactly the requested count sequentially, even if the selection changes', () => {
      component.repetitions = 3;
      component.submitForm();
      component.repetitions = 20;
      expect(add).toHaveBeenCalledTimes(1);
      for (let index = 0; index < 3; index++) {
        expect(navigate).not.toHaveBeenCalled();
        requests[index].next({fid: 'TEST' + index});
        requests[index].complete();
        expect(add).toHaveBeenCalledTimes(Math.min(index + 2, 3));
      }
      expect(navigate).toHaveBeenCalledTimes(1);
      expect(component.submitting).toBeFalse();
    });

    it('stops after an error without retrying or starting the remaining orders', () => {
      component.repetitions = 3;
      component.submitForm();
      requests[0].next({fid: 'TEST1'});
      requests[1].error(new Error('Connection lost'));
      expect(add).toHaveBeenCalledTimes(2);
      expect(error).toHaveBeenCalledTimes(1);
      expect(navigate).not.toHaveBeenCalled();
      expect(component.submitting).toBeFalse();
    });

    it('cancels queued submissions when leaving the form', () => {
      component.repetitions = 3;
      component.submitForm();
      fixture.destroy();
      requests[0].next({fid: 'TEST1'});
      expect(add).toHaveBeenCalledTimes(1);
      expect(navigate).not.toHaveBeenCalled();
      expect(component.submitting).toBeFalse();
    });

    it('rejects missing, fractional, and out-of-range repetition counts', () => {
      for (const count of [undefined, NaN, 0, -1, 1.5, 21]) {
        component.repetitions = count;
        component.submitForm();
      }
      expect(add).not.toHaveBeenCalled();
      expect(error).toHaveBeenCalledTimes(6);
    });

    if (charge) {
      it('increments sequential charge order codes and detaches repeated orders', () => {
        const chargeComponent = component as AddChargeOrderComponent;
        chargeComponent.isSequence = true;
        chargeComponent.repetitions = 3;
        chargeComponent.submitForm();
        for (let index = 0; index < 3; index++) requests[index].next({fid: 'TEST' + index});
        expect(add.calls.allArgs().map(args => args[0].code)).toEqual(['TEST100', 'TEST101', 'TEST102']);
        expect(add.calls.allArgs().every(args => args[0].order === undefined)).toBeTrue();
      });
    }
  });
}
