import {User} from './user.model';
import {PlanningTask} from './planningTask.model';
import {Order} from './order.model';

export class Planning {
  static readonly STATUS_NEW: number = 0;
  static readonly STATUS_SENT: number = 1;
  static readonly STATUS_DONE: number = 2;
  static readonly STATUS_PROGRESS: number = 3;
  static readonly STATUS_INCIDENCE: number = 4;
  static readonly STATUS_COMPLETED: number = 5;
  static readonly STATUS_ACCEPTED: number = 6;
  static readonly STATUS_CONSTRUCTION: number = -1;

  constructor(
    public id: string,
    public fid: string,
    public user: User,
    public order: Order,
    public planningTasks: PlanningTask[],
    public notes: string,
    public status: number,
    public tsStart: number,
    public tsEnd: number,
    public historified: boolean,
    public priority: number,
    public created: number,
    public updated: number
  ) {
  }
}
