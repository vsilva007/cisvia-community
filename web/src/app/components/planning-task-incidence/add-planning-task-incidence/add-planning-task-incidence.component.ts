import {Observable} from 'rxjs';
import {Component, OnInit} from '@angular/core';
import {AuthorizationService} from '../../../services/authorization.service';
import {UntypedFormBuilder, UntypedFormGroup, Validators} from '@angular/forms';
import {ToastrService} from 'ngx-toastr';
import {ActivatedRoute, Router} from '@angular/router';
import {Location as BrowserLocation} from '@angular/common';
import {TranslateService} from '@ngx-translate/core';
import {PlanningTaskIncidenceService} from '../../../services/planningTaskIncidence.service';
import {PlanningTaskIncidence} from '../../../model/planningTaskIncidence.model';
import {PlanningTaskService} from '../../../services/planningTask.service';
import {PlanningTask} from '../../../model/planningTask.model';

@Component({
  standalone: false,
  selector: 'app-add-planning-task-incidence',
  templateUrl: './add-planning-task-incidence.component.html',
  styleUrls: ['./add-planning-task-incidence.component.css']
})
export class AddPlanningTaskIncidenceComponent implements OnInit {

  public form: UntypedFormGroup;
  public serverError: any;
  public errors = {
    notes: {error: false, errorTag: ''}
  };

  planningTaskId: string;
  planningTaskFid: string;
  planningTask: PlanningTask;

  loading = true;
  saving = false;
  tasks: PlanningTask[] = [];
  global = false;

  constructor(
    private translate: TranslateService,
    private toastr: ToastrService,
    private route: ActivatedRoute,
    private router: Router,
    private location: BrowserLocation,
    private authorizationService: AuthorizationService,
    private formBuilder: UntypedFormBuilder,
    private planningTaskService: PlanningTaskService,
    private planningTaskIncidenceService: PlanningTaskIncidenceService,
  ) {
    this.loading = true;
    this.translate.setDefaultLang(this.authorizationService.getLanguage());
  }

  ngOnInit() {
    this.planningTaskId = this.route.snapshot.params['id'];
    this.global = !this.planningTaskId;
    this.form = this.formBuilder.group({
      task: [this.planningTaskId || '', Validators.required],
      notes: ['', [Validators.required, Validators.maxLength(1024), Validators.pattern(/\S/)]]
    });
    const request: Observable<PlanningTask | PlanningTask[]> = this.global ? this.planningTaskService.get() : this.planningTaskService.getById({id: this.planningTaskId});
    request.subscribe({
      next: result => {
        if (Array.isArray(result)) this.tasks = result;
        else { this.planningTask = result; this.planningTaskFid = result.fid; }
        this.loading = false;
      },
      error: error => { this.serverError = error; this.loading = false; }
    });
  }

  resetForm() {
    this.form.controls['notes'].setValue('');
    this.initErrors();
  }

  public submitForm() {
    if (this.saving) return;
    this.initErrors();
    this.form.markAllAsTouched();
    if (this.form.valid && this.form.controls.notes.value.trim()) {
      this.saving = true;
      this.planningTaskId = this.form.controls.task.value;
      this.planningTaskIncidenceService.add(this.createIncidence()).subscribe(
        incidence => this.returnToIncidences(incidence),
        error => { this.saving = false; if (!error?.notified) this.toastr.error(this.translate.instant('INCIDENCES_SAVE_ERROR')); }
      );
    } else {
      if (!this.form.controls['notes'].valid) {
        this.errors.notes = {error: true, errorTag: 'FIELD_REQUIRED'};
      }
    }
  }

  private initErrors() {
    this.errors = {
      notes: {error: false, errorTag: ''}
    };
  }

  private returnToIncidences(incidence: PlanningTaskIncidence) {
    this.toastr.success('Incidence ' + incidence.fid + ' has successfuly been created.');
    this.router.navigate(this.global ? ['/incidences'] : ['/incidences', this.planningTaskId], {queryParams: this.global ? {} : {fid: this.planningTask.fid}});
  }

  cancel() {
    this.location.back();
  }

  revalidateField(field: string) {
    this.errors[field] = {error: true, errorTag: ''};
  }

  private createIncidence() {
    return {
      id: undefined,
      fid: undefined,
      notes: this.form.controls['notes'].value,
      planningTask: {id: this.planningTaskId}
    };
  }

}
