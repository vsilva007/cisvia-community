import {Injectable} from '@angular/core';

@Injectable()
export class FilterSessionService {

  private localStorageService;

  constructor() {
    this.localStorageService = localStorage;
  }

  // order filter

  setOrderFilter(value: string): void {
    this.localStorageService.setItem('orderFilter', value);
  }

  loadOrderFilter(): string {
    var value = this.localStorageService.getItem('orderFilter');
    return (value) ? value : '';
  }

  getOrderFilter(): string {
    return this.loadOrderFilter();
  }

  // charge order filter

  setChargeOrderFilter(value: string): void {
    this.localStorageService.setItem('chargeOrderFilter', value);
  }

  loadChargeOrderFilter(): string {
    var value = this.localStorageService.getItem('chargeOrderFilter');
    return (value) ? value : '';
  }

  getChargeOrderFilter(): string {
    return this.loadChargeOrderFilter();
  }

  // planning filter

  setPlanningFilter(value: string): void {
    this.localStorageService.setItem('planningFilter', value);
  }

  loadPlanningFilter(): string {
    var value = this.localStorageService.getItem('planningFilter');
    return (value) ? value : '';
  }

  getPlanningFilter(): string {
    return this.loadPlanningFilter();
  }

  resetFilters() {
    this.setOrderFilter('');
    this.setChargeOrderFilter('');
    this.setPlanningFilter('');
    this.setDateStartFilter(undefined);
    this.setDateEndFilter(undefined);
  }

  setDateStartFilter(dateStart: string) {
    if (dateStart) {
      this.localStorageService.setItem('dateStartFilter', dateStart);
    } else {
      this.localStorageService.removeItem('dateStartFilter');
    }
  }

  loadDateStartFilter(): string {
    var value = this.localStorageService.getItem('dateStartFilter');
    return (value) ? value : '';
  }

  getDateStartFilter(): string {
    return this.loadDateStartFilter();
  }

  setDateEndFilter(dateEnd: string) {
    if (dateEnd) {
      this.localStorageService.setItem('dateEndFilter', dateEnd);
    } else {
      this.localStorageService.removeItem('dateEndFilter');
    }
  }

  loadDateEndFilter(): string {
    var value = this.localStorageService.getItem('dateEndFilter');
    return (value) ? value : '';
  }

  getDateEndFilter(): string {
    return this.loadDateEndFilter();
  }
}
