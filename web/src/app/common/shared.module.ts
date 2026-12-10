import {StatusBadgeComponent, StatusSummaryComponent} from '../components/entity-status/entity-status.component';
import {CisviaPaginatorIntl, CisviaDateTimeIntl} from '../ui-intl';
import {FilterHelpComponent} from '../components/filter-help/filter-help.component';
import {CisviaDateTimeAdapter} from '../cisvia-date-time-adapter';
import {PasswordStrengthComponent, PasswordStrengthInfoComponent} from '../components/password-strength/password-strength.component';
import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {PageHeaderComponent} from '../components/page-header/page-header.component';
import {RouterModule} from '@angular/router';
import {TranslateLoader, TranslateModule} from '@ngx-translate/core';
import {HttpClient} from '@angular/common/http';
import {forkJoin, Observable} from 'rxjs';
import {map} from 'rxjs/operators';
import {MAT_DIALOG_DATA, MatDialogModule, MatDialogRef} from '@angular/material/dialog';
import {MatAutocompleteModule} from '@angular/material/autocomplete';
import {MatCheckboxModule} from '@angular/material/checkbox';
import {MatChipsModule} from '@angular/material/chips';
import {MatExpansionModule} from '@angular/material/expansion';
import {MAT_FORM_FIELD_DEFAULT_OPTIONS, MatFormFieldModule} from '@angular/material/form-field';
import {MatGridListModule} from '@angular/material/grid-list';
import {MatIconModule} from '@angular/material/icon';
import {MatInputModule} from '@angular/material/input';
import {MatListModule} from '@angular/material/list';
import {MatPaginatorIntl, MatPaginatorModule} from '@angular/material/paginator';
import {MatProgressBarModule} from '@angular/material/progress-bar';
import {MatProgressSpinnerModule} from '@angular/material/progress-spinner';
import {MatRadioModule} from '@angular/material/radio';
import {MatSelectModule} from '@angular/material/select';
import {MatSliderModule} from '@angular/material/slider';
import {MatSortModule} from '@angular/material/sort';
import {MatStepperModule} from '@angular/material/stepper';
import {MatTableModule} from '@angular/material/table';
import {MatTabsModule} from '@angular/material/tabs';
import {MatTooltipModule} from '@angular/material/tooltip';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import {ServerExceptionComponent} from '../components/server-exception/server-exception.component';
import {EllipsisPipe} from '../pipes/ellipsis.pipe';
import {ConfirmActionComponent} from '../dialog/confirm-action/confirm-action.component';
import {PageNotAuthorizedComponent} from '../components/page-not-authorized/page-not-authorized.component';
import {PageNotFoundComponent} from '../components/page-not-found/page-not-found.component';
import {FindLocationComponent} from '../dialog/find-location/find-location.component';
import {DateTimeAdapter, OwlDateTimeIntl, OWL_DATE_TIME_LOCALE, OwlDateTimeModule, OwlNativeDateTimeModule} from '@danielmoncada/angular-datetime-picker';
import {AttachLocationComponent} from '../dialog/attach-location/attach-location.component';
import {AddLocationComponent} from '../components/location/location/add-location/add-location.component';
import {ViewLocationComponent} from '../components/location/location/view-location/view-location.component';
import {AddTerminalComponent} from '../components/terminal/add-terminal/add-terminal.component';
import {ViewTerminalComponent} from '../components/terminal/view-terminal/view-terminal.component';
import {AttachTerminalComponent} from '../dialog/attach-terminal/attach-terminal.component';
import {ViewOrderProductComponent} from '../dialog/view-order-product/view-order-product.component';
import {ViewOrderComponent} from '../components/order/view-order/view-order.component';
import {AttachOrderComponent} from '../dialog/attach-order/attach-order.component';
import {ViewOrderClientComponent} from '../dialog/view-order-client/view-order-client.component';
import {ShowLocationComponent} from '../dialog/show-location/show-location.component';
import {NgSelectModule} from '@ng-select/ng-select';
import {DndModule} from 'ngx-drag-drop';
import {NotificationComponent} from '../dialog/notification/notification.component';
import {ConfirmPlanningComponent} from '../dialog/confirm-planning/confirm-planning.component';
import {ScheduleComponent} from '../components/scheduler/schedule/schedule.component';
import {CalendarModule} from 'angular-calendar';
import {ModifyPlanningComponent} from '../dialog/modify-planning/modify-planning.component';
import {CompletePlanningComponent} from '../dialog/complete-planning/complete-planning.component';
import {FilterSessionService} from '../services/filter-session.service';
import {ConfirmChargeOrderAssignationComponent} from '../dialog/confirm-charge-order-assignation/confirm-charge-order-assignation.component';
import {InfiniteScrollModule} from 'ngx-infinite-scroll';
import {TableModule} from 'primeng/table';
import {ConfirmPlanningQuantitiesComponent} from '../dialog/confirm-planning-quantities/confirm-planning-quantities.component';
import {AppendOrRestartComponent} from '../dialog/append-or-restart/append-or-restart.component';
import {EditPlanningPriorityComponent} from '../dialog/edit-planning-priority/edit-planning-priority.component';
import {NgCircleProgressModule} from 'ng-circle-progress';
import {BulkEditorComponent} from '../dialog/bulk-editor/bulk-editor.component';
import {CalendarComponent} from '../components/scheduler/calendar/calendar.component';
import {PlanningDetailsAndActionsComponent} from '../dialog/planning-details-and-actions/planning-details-and-actions.component';
import {PickListModule} from 'primeng/picklist';
import {OrderListModule} from 'primeng/orderlist';
import {DragDropModule} from 'primeng/dragdrop';
import {DatePickerCloseDirective} from '../directives/date-picker-close.directive';
import {TableCellTooltipDirective} from '../directives/table-cell-tooltip.directive';

class CisviaTranslateLoader implements TranslateLoader {
  constructor(private http: HttpClient) {}
  getTranslation(lang: string): Observable<any> {
    const base = this.http.get<any>('./assets/i18n/en.json');
    if (lang === 'en') return base;
    return forkJoin([base, this.http.get<any>(`./assets/i18n/${lang}.json`)]).pipe(map(([fallback, selected]) => ({...fallback, ...selected})));
  }
}

export function createTranslateLoader(http: HttpClient) {
  return new CisviaTranslateLoader(http);
}

@NgModule({
  imports: [StatusBadgeComponent, StatusSummaryComponent,
    FilterHelpComponent,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule,
    MatTableModule,
    MatCheckboxModule,
    MatPaginatorModule,
    MatSortModule,
    MatTooltipModule,
    MatDialogModule,
    MatProgressBarModule,
    MatProgressSpinnerModule,
    MatChipsModule,
    MatAutocompleteModule,
    MatFormFieldModule,
    MatIconModule,
    MatListModule,
    MatInputModule,
    MatSelectModule,
    MatRadioModule,
    MatStepperModule,
    MatSliderModule,
    MatExpansionModule,
    MatTabsModule,
    TranslateModule,

    OwlDateTimeModule,
    OwlNativeDateTimeModule,
    NgSelectModule,
    DndModule,
    MatGridListModule,
    CalendarModule,
    CalendarComponent,
    InfiniteScrollModule,
    TableModule,
    PickListModule,
    OrderListModule,

    NgCircleProgressModule.forRoot({
      // set defaults here
      radius: 100,
      outerStrokeWidth: 16,
      innerStrokeWidth: 8,
      outerStrokeColor: '#78C000',
      innerStrokeColor: '#C7E596',
      animationDuration: 300,
    }),
    DragDropModule
  ],
  declarations: [
    PasswordStrengthComponent,
    PasswordStrengthInfoComponent,
    PageHeaderComponent,
    ServerExceptionComponent,
    AppendOrRestartComponent,
    EditPlanningPriorityComponent,
    PlanningDetailsAndActionsComponent,
    ConfirmActionComponent,
    NotificationComponent,
    ConfirmPlanningComponent,
    ConfirmPlanningQuantitiesComponent,
    ConfirmChargeOrderAssignationComponent,
    FindLocationComponent,
    AttachLocationComponent,
    AttachTerminalComponent,
    BulkEditorComponent,
    AttachOrderComponent,
    PageNotFoundComponent,
    PageNotAuthorizedComponent,
    AddLocationComponent,
    ViewLocationComponent,
    AddTerminalComponent,
    ViewTerminalComponent,
    ViewOrderProductComponent,
    ViewOrderClientComponent,
    ShowLocationComponent,
    ModifyPlanningComponent,
    CompletePlanningComponent,
    ViewOrderComponent,
    ScheduleComponent,
    EllipsisPipe,
    DatePickerCloseDirective,
    TableCellTooltipDirective
  ],
  providers: [
    {provide: MatPaginatorIntl, useClass: CisviaPaginatorIntl},
    {provide: OwlDateTimeIntl, useClass: CisviaDateTimeIntl},
    {provide: DateTimeAdapter, useClass: CisviaDateTimeAdapter},
    {provide: MAT_FORM_FIELD_DEFAULT_OPTIONS, useValue: {appearance: 'outline', subscriptSizing: 'dynamic'}},
    {provide: OWL_DATE_TIME_LOCALE, useValue: 'es-es'},
    {provide: MatDialogRef, useValue: {}},
    {provide: MAT_DIALOG_DATA, useValue: []},
    FilterSessionService
  ],
  exports: [StatusBadgeComponent, StatusSummaryComponent,
    FilterHelpComponent,
    DatePickerCloseDirective,
    TableCellTooltipDirective,
    PasswordStrengthComponent,
    PasswordStrengthInfoComponent,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule,
    MatTableModule,
    MatCheckboxModule,
    MatPaginatorModule,
    MatSortModule,
    MatTooltipModule,
    MatDialogModule,
    MatProgressBarModule,
    MatProgressSpinnerModule,
    MatChipsModule,
    MatAutocompleteModule,
    MatFormFieldModule,
    MatIconModule,
    MatListModule,
    MatInputModule,
    MatSelectModule,
    MatRadioModule,
    MatStepperModule,
    MatSliderModule,
    MatExpansionModule,
    MatTabsModule,
    TranslateModule,

    OwlDateTimeModule,
    OwlNativeDateTimeModule,
    NgSelectModule,
    DndModule,
    MatGridListModule,
    CalendarModule,
    CalendarComponent,
    InfiniteScrollModule,
    TableModule,
    PickListModule,
    OrderListModule,
    PageHeaderComponent,
    ServerExceptionComponent,
    AppendOrRestartComponent,
    EditPlanningPriorityComponent,
    PlanningDetailsAndActionsComponent,
    ConfirmActionComponent,
    NotificationComponent,
    ConfirmPlanningComponent,
    ConfirmPlanningQuantitiesComponent,
    ConfirmChargeOrderAssignationComponent,
    FindLocationComponent,
    AttachLocationComponent,
    AttachTerminalComponent,
    BulkEditorComponent,
    AttachOrderComponent,
    PageNotFoundComponent,
    PageNotAuthorizedComponent,
    AddLocationComponent,
    ViewLocationComponent,
    AddTerminalComponent,
    ViewTerminalComponent,
    ViewOrderProductComponent,
    ViewOrderClientComponent,
    ShowLocationComponent,
    ModifyPlanningComponent,
    CompletePlanningComponent,
    ViewOrderComponent,
    ScheduleComponent,
    EllipsisPipe,

    NgCircleProgressModule,
    DragDropModule
  ]
})
export class SharedModule {
}
