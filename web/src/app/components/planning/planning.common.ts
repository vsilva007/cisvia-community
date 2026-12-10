import {Planning} from '../../model/planning.model';
import {CommonUtils} from '../../common/common.utils';
import {Constants} from '../../common/constants';
import {User} from '../../model/user.model';

export class PlanningCommons {

  static isPlanningDeletable(planning: Planning, user: User) {
    const deletable: boolean = (planning.status === Planning.STATUS_NEW ||
      planning.status === Planning.STATUS_ACCEPTED ||
      planning.status === Planning.STATUS_CONSTRUCTION ||
      planning.status === Planning.STATUS_SENT ||
      planning.status === Planning.STATUS_PROGRESS ||
      planning.status === Planning.STATUS_INCIDENCE) && (
      CommonUtils.hasPermission(Constants.PERMISSION_ADMIN, user.role.permissions) ||
      CommonUtils.hasPermission(Constants.PERMISSION_PLANNINGS_DELETE, user.role.permissions));
    return deletable;
  }

  static isPlanningHistoryDeletable(planning: Planning, user: User) {
    const deletable: boolean = (planning.historified) && (
      CommonUtils.hasPermission(Constants.PERMISSION_ADMIN, user.role.permissions) ||
      CommonUtils.hasPermission(Constants.PERMISSION_HISTORY_PLANNINGS_UNHISTORY, user.role.permissions));
    return deletable;
  }

  static isPlanningEditable(planning: Planning, user: User) {
    const editable: boolean = (planning.status === Planning.STATUS_NEW ||
      planning.status === Planning.STATUS_CONSTRUCTION ||
      planning.status === Planning.STATUS_SENT ||
      planning.status === Planning.STATUS_ACCEPTED ||
      planning.status === Planning.STATUS_PROGRESS) && (
      CommonUtils.hasPermission(Constants.PERMISSION_ADMIN, user.role.permissions) ||
      CommonUtils.hasPermission(Constants.PERMISSION_PLANNINGS_EDIT, user.role.permissions));
    return editable;
  }

  static isPlanningParcialEditable(planning: Planning) {
    const editable: boolean = (planning.status === Planning.STATUS_ACCEPTED ||
      planning.status === Planning.STATUS_PROGRESS);
    return editable;
  }

  static isPlanningSendable(planning: Planning, user: User) {
    const sendable: boolean = planning.status === Planning.STATUS_NEW
      && (CommonUtils.hasPermission(Constants.PERMISSION_ADMIN, user.role.permissions)
        || CommonUtils.hasPermission(Constants.PERMISSION_PLANNINGS_SEND, user.role.permissions));
    return sendable;
  }
}
