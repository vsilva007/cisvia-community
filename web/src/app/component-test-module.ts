import {EMPTY} from 'rxjs';
import {MapLoaderService} from './services/map-loader.service';
import {HttpClientTestingModule} from '@angular/common/http/testing';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog';
import {AppModule} from './app.module';
import {OrderModule} from './components/order/order.module';
import {HomeModule} from './components/home/home.module';
import {RoleModule} from './components/role/role.module';
import {LocationModule} from './components/location/location.module';
import {PlanningTaskIncidenceModule} from './components/planning-task-incidence/planning-task-incidence.module';
import {ChargeOrderModule} from './components/chargeOrder/chargeOrder.module';
import {PlanningModule} from './components/planning/planning.module';
import {ProviderModule} from './components/provider/provider.module';
import {SchedulerModule} from './components/scheduler/scheduler.module';
import {TerminalModule} from './components/terminal/terminal.module';
import {UserModule} from './components/user/user.module';
import {ProductModule} from './components/product/product.module';
import {CaeModule} from './components/cae/cae.module';
import {HistoryModule} from './components/history/history.module';
import {ReportModule} from './components/report/report.module';
import {MainModule} from './components/main/main.module';
import {PlanningTaskModule} from './components/planning-task/planning-task.module';
import {ClientModule} from './components/client/client.module';
import {BaseModule} from './components/base/base.module';
import {PlanningService} from './services/planning.service';
import {DataService} from './services/data.service';
import {FilterSessionService} from './services/filter-session.service';
import {TerminalService} from './services/terminal.service';
import {PlanningTaskIncidenceService} from './services/planningTaskIncidence.service';
import {StatusService} from './services/status.service';
import {HttpClientService} from './services/httpclient.service';
import {LoginService} from './services/login.service';
import {PlanningTaskService} from './services/planningTask.service';
import {DashboardService} from './services/dashboard.service';
import {PermissionService} from './services/permission.service';
import {OrderService} from './services/order.service';
import {UserService} from './services/user.service';
import {CaeService} from './services/cae.service';
import {TraceService} from './services/trace.service';
import {ClientService} from './services/client.service';
import {BaseService} from './services/base.service';
import {AuthorizationService} from './services/authorization.service';
import {ConstantService} from './services/constant.service';
import {LockService} from './services/lock.service';
import {UploadService} from './services/upload.service';
import {ProviderService} from './services/provider.service';
import {ThemePreloaderService} from './services/themePreloader.service';
import {ProductService} from './services/product.service';
import {LocationService} from './services/location.service';
import {ChargeOrderService} from './services/charge-order.service';
import {RoleService} from './services/role.service';

// Component smoke tests use the actual application modules and an isolated HTTP backend.
export function componentTestModule() {
  const user = {id: 'test-user', name: 'Test', surname: 'User', basesList: [],
    role: {id: 'test-role', name: 'administrator', permissions: []}};
  const client = {id: 'test-client', name: 'Client', locations: []};
  const order = {fid: 'ORDER-1', clients: [], products: [], date: Date.now(), dateFrom: Date.now(), dateTo: Date.now(), status: 0};
  localStorage.setItem('currentUser', JSON.stringify({user}));
  return {
    imports: [AppModule, OrderModule, HomeModule, RoleModule, LocationModule, PlanningTaskIncidenceModule, ChargeOrderModule, PlanningModule, ProviderModule, SchedulerModule, TerminalModule, UserModule, ProductModule, CaeModule, HistoryModule, ReportModule, MainModule, PlanningTaskModule, ClientModule, BaseModule, HttpClientTestingModule],
    providers: [
      {provide: MapLoaderService, useValue: {googleErrors: EMPTY, quota: EMPTY, getConfiguration: () => Promise.resolve({bing: "", google: ""}), loadBing: () => Promise.reject(new Error("Map unavailable in unit tests")), loadGoogle: () => Promise.reject(new Error("Map unavailable in unit tests"))}},PlanningService, DataService, FilterSessionService, TerminalService, PlanningTaskIncidenceService, StatusService, HttpClientService, LoginService, PlanningTaskService, DashboardService, PermissionService, OrderService, UserService, CaeService, TraceService, ClientService, BaseService, AuthorizationService, ConstantService, LockService, UploadService, ProviderService, ThemePreloaderService, ProductService, LocationService, ChargeOrderService, RoleService,
      {provide: ThemePreloaderService, useValue: {displayed: () => false, hide: () => {}, show: () => {}}},
      {provide: MAT_DIALOG_DATA, useValue: {
        verb: 'confirm', ids: [], fids: [], locations: [], terminals: [], selectedLocations: [], selectedTerminals: [],
        products: [], clients: [client], users: [user], order, user,
        current: {client, location: {id: 'test-location'}, products: []},
        planning: {id: 'test-planning', order, user, tsStart: Date.now(), tsEnd: Date.now(), status: 0},
        selectedDate: Date.now(), dateFrom: Date.now(), dateTo: Date.now(), planningForUserAndDate: [],
        orderStatuses: [{id: 0, name: 'new'}], planningStatuses: [{id: 0, name: 'new'}], coordonates: []
      }},
      {provide: MatDialogRef, useValue: {close: () => {}, afterClosed: () => {}}}
    ]
  };
}
