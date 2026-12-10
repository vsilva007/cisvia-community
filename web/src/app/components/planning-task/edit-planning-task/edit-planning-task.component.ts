import {Component, OnInit} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {PlanningTaskService} from '../../../services/planningTask.service';
import {PlanningTask} from '../../../model/planningTask.model';
import {DemoAccessService} from '../../../services/demo-access.service';

@Component({standalone: false, selector: 'app-edit-planning-task', templateUrl: './edit-planning-task.component.html', styleUrls: ['./edit-planning-task.component.css']})
export class EditPlanningTaskComponent implements OnInit {
  task: PlanningTask;
  saving = false;
  constructor(private route: ActivatedRoute, private router: Router, private service: PlanningTaskService, public demo: DemoAccessService) {}
  ngOnInit() {
    this.service.getById({id: this.route.snapshot.paramMap.get('id')}).subscribe(task => this.task = task);
  }
  back() { this.router.navigate(['/tasks', this.task.planningId]); }
  save() {
    if (this.saving || !this.demo.canEdit(this.task.id)) return;
    this.saving = true;
    this.service.update({id: this.task.id, quantity: this.task.quantity, address: this.task.address, priority: this.task.priority}).subscribe({
      next: () => this.back(), error: () => this.saving = false
    });
  }
}
