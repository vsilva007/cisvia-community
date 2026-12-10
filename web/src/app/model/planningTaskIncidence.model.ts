import {PlanningTask} from './planningTask.model';

export class PlanningTaskIncidence {
  constructor(
    public id: string,
    public fid: string,
    public notes: string,
    public planningTask: PlanningTask,
    public created: number,
    public updated: number
  ) {
  }
}
