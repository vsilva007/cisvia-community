import {NgModule} from '@angular/core';
import {MainRouting} from './main.routing';
import {MainComponent} from './main.component';
import {ToolbarComponent} from '../toolbar/toolbar.component';
import {LoginComponent} from '../login/login.component';
import {NavbarComponent} from '../navbar/navbar.component';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
// import {SlimLoadingBarModule} from "ng2-slim-loading-bar";
import {AuthGuard} from '../../guards';
import {AuthorizationService} from '../../services/authorization.service';
import {ThemePreloaderService} from '../../services/themePreloader.service';
import {LoginGuard} from '../../guards/login.guard';
import {LoginService} from '../../services/login.service';
import {HttpClientService} from '../../services/httpclient.service';
import {SharedModule} from '../../common/shared.module';
import {MapComponent} from '../map/map.component';
import {RoleGuard} from '../../guards/role.guard';
import {ReportComponent} from '../report/report.component';
import {TraceComponent} from '../trace/trace.component';
import {TraceService} from '../../services/trace.service';
import {ConstantService} from '../../services/constant.service';
import {OrderService} from '../../services/order.service';
import {ChargeOrderService} from '../../services/charge-order.service';

@NgModule({
  imports: [
    SharedModule,
    MainRouting,
    FormsModule,
    ReactiveFormsModule,
    // SlimLoadingBarModule
  ],
  declarations: [
    MainComponent,
    ToolbarComponent,
    NavbarComponent,
    LoginComponent,
    MapComponent,
    TraceComponent,
    ReportComponent
  ],
  providers: [
    AuthGuard,
    LoginGuard,
    RoleGuard,
    AuthorizationService,
    LoginService,
    TraceService,
    ConstantService,
    OrderService,
    ChargeOrderService,
    HttpClientService,
    ThemePreloaderService
  ],
  bootstrap: [MainComponent]
})
export class MainModule {
}
