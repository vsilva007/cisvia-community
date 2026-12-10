import {ApiNotificationInterceptor, WebErrorHandler} from './services/api-notification.interceptor';
import {CalendarModule, DateAdapter} from 'angular-calendar';
import {adapterFactory} from 'angular-calendar/date-adapters/date-fns';
import {providePrimeNG} from 'primeng/config';
import Aura from '@primeuix/themes/aura';
import {ErrorHandler, NgModule} from '@angular/core';
import {AppComponent} from './app.component';
import {MainModule} from './components/main/main.module';
// import {SlimLoadingBarModule} from "ng2-slim-loading-bar";
import {routing} from './app.routing';
import 'hammerjs';
import {ToastrModule} from 'ngx-toastr';
import {ScrollingModule} from '@angular/cdk/scrolling';
import {BrowserModule} from '@angular/platform-browser';
import {BrowserAnimationsModule} from '@angular/platform-browser/animations';
import {HTTP_INTERCEPTORS, HttpClient, HttpClientModule} from '@angular/common/http';
import {TranslateLoader, TranslateModule} from '@ngx-translate/core';
import {createTranslateLoader} from './common/shared.module';

@NgModule({
  imports: [
    BrowserModule,
    TranslateModule.forRoot({loader: {provide: TranslateLoader, useFactory: createTranslateLoader, deps: [HttpClient]}}),
    CalendarModule.forRoot({provide: DateAdapter, useFactory: adapterFactory}),
    BrowserAnimationsModule,
    ToastrModule.forRoot(),
    routing,
    MainModule,
    ScrollingModule,
    HttpClientModule,
    // SlimLoadingBarModule
  ],
  declarations: [
    AppComponent,
  ],
  providers: [{provide: HTTP_INTERCEPTORS, useClass: ApiNotificationInterceptor, multi: true}, {provide: ErrorHandler, useClass: WebErrorHandler}, providePrimeNG({theme: {preset: Aura, options: {darkModeSelector: '[data-theme="dark"]'}}})],
  bootstrap: [
    AppComponent
  ],
})
export class AppModule {
}
