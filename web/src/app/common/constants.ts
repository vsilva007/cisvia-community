export class Constants {


  static BING_KEY = '';

  static readonly DEFAULT_UUID_VALUE = '00000000-0000-0000-0000-000000000000';
  static readonly DEFAULT_NUMBER_VALUE = '-1';
  static readonly DEFAULT_NO_VALUE_STRING = '---';

  static readonly LOCK_DATA_PROCESS = 'DATA_PROCESS';
  static readonly LOCK_HEPTAN_FILE = 'HEPTAN_FILE';
  static readonly LOCK_VEOSAT_FILE = 'VEOSAT_FILE';

  static readonly dateFormat: Intl.DateTimeFormatOptions = {
    day: 'numeric', month: 'numeric', year: 'numeric'
  };

  static readonly dateTimeFormat: Intl.DateTimeFormatOptions = {
    day: 'numeric', month: 'numeric', year: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric'
  };

  static readonly dateTimeFormat_noSeconds: Intl.DateTimeFormatOptions = {
    day: 'numeric', month: 'numeric', year: 'numeric', hour: 'numeric', minute: 'numeric'
  };

  static readonly PERMISSION_ADMIN = 'administrator';
  static readonly PERMISSION_MAP = 'map';
  static readonly PERMISSION_ORDERS_HOME = 'orders-home';
  static readonly PERMISSION_ORDERS_ADD = 'orders-add';
  static readonly PERMISSION_ORDERS_EDIT = 'orders-edit';
  static readonly PERMISSION_ORDERS_VIEW = 'orders-view';
  static readonly PERMISSION_ORDERS_DELETE = 'orders-delete';
  static readonly PERMISSION_ORDERS_EXPORT = 'orders-export';
  static readonly PERMISSION_CHARGE_ORDERS_HOME = 'charge-orders-home';
  static readonly PERMISSION_CHARGE_ORDERS_ADD = 'charge-orders-add';
  static readonly PERMISSION_CHARGE_ORDERS_EDIT = 'charge-orders-edit';
  static readonly PERMISSION_CHARGE_ORDERS_VIEW = 'charge-orders-view';
  static readonly PERMISSION_CHARGE_ORDERS_DELETE = 'charge-orders-delete';
  static readonly PERMISSION_CHARGE_ORDERS_EXPIRES = 'charge-orders-expires';
  static readonly PERMISSION_CHARGE_ORDERS_EXPORT = 'charge-orders-export';
  static readonly PERMISSION_CHARGE_ORDERS_LOCKS = 'charge-orders-locks';
  static readonly PERMISSION_USERS_HOME = 'users-home';
  static readonly PERMISSION_USERS_ADD = 'users-add';
  static readonly PERMISSION_USERS_EDIT = 'users-edit';
  static readonly PERMISSION_USERS_VIEW = 'users-view';
  static readonly PERMISSION_USERS_DELETE = 'users-delete';
  static readonly PERMISSION_ROLES_HOME = 'roles-home';
  static readonly PERMISSION_ROLES_ADD = 'roles-add';
  static readonly PERMISSION_ROLES_EDIT = 'roles-edit';
  static readonly PERMISSION_ROLES_VIEW = 'roles-view';
  static readonly PERMISSION_ROLES_DELETE = 'roles-delete';
  static readonly PERMISSION_CLIENTS_HOME = 'clients-home';
  static readonly PERMISSION_CLIENTS_ADD = 'clients-add';
  static readonly PERMISSION_CLIENTS_EDIT = 'clients-edit';
  static readonly PERMISSION_CLIENTS_VIEW = 'clients-view';
  static readonly PERMISSION_CLIENTS_DELETE = 'clients-delete';
  static readonly PERMISSION_PROVIDERS_HOME = 'providers-home';
  static readonly PERMISSION_PROVIDERS_ADD = 'providers-add';
  static readonly PERMISSION_PROVIDERS_EDIT = 'providers-edit';
  static readonly PERMISSION_PROVIDERS_VIEW = 'providers-view';
  static readonly PERMISSION_PROVIDERS_DELETE = 'providers-delete';
  static readonly PERMISSION_TERMINALS_HOME = 'terminals-home';
  static readonly PERMISSION_TERMINALS_ADD = 'terminals-add';
  static readonly PERMISSION_TERMINALS_ATTACH = 'terminals-attach';
  static readonly PERMISSION_TERMINALS_EDIT = 'terminals-edit';
  static readonly PERMISSION_TERMINALS_VIEW = 'terminals-view';
  static readonly PERMISSION_TERMINALS_DELETE = 'terminals-delete';
  static readonly PERMISSION_CAES_HOME = 'caes-home';
  static readonly PERMISSION_CAES_ADD = 'caes-add';
  static readonly PERMISSION_CAES_EDIT = 'caes-edit';
  static readonly PERMISSION_CAES_VIEW = 'caes-view';
  static readonly PERMISSION_CAES_DELETE = 'caes-delete';
  static readonly PERMISSION_PRODUCTS_HOME = 'products-home';
  static readonly PERMISSION_PRODUCTS_ADD = 'products-add';
  static readonly PERMISSION_PRODUCTS_EDIT = 'products-edit';
  static readonly PERMISSION_PRODUCTS_VIEW = 'products-view';
  static readonly PERMISSION_PRODUCTS_DELETE = 'products-delete';
  static readonly PERMISSION_PLANNINGS_HOME = 'plannings-home';
  static readonly PERMISSION_PLANNINGS_ADD = 'plannings-add';
  static readonly PERMISSION_PLANNINGS_EDIT = 'plannings-edit';
  static readonly PERMISSION_PLANNINGS_VIEW = 'plannings-view';
  static readonly PERMISSION_PLANNINGS_DELETE = 'plannings-delete';
  static readonly PERMISSION_PLANNINGS_SEND = 'plannings-send';
  static readonly PERMISSION_PLANNINGS_INCIDENCE = 'plannings-incidence';
  static readonly PERMISSION_PLANNINGS_COMPLETE = 'plannings-complete';
  static readonly PERMISSION_PLANNINGS_EXPORT = 'plannings-export';
  static readonly PERMISSION_LOCATIONS_HOME = 'locations-home';
  static readonly PERMISSION_LOCATIONS_ADD = 'locations-add';
  static readonly PERMISSION_LOCATIONS_EDIT = 'locations-edit';
  static readonly PERMISSION_LOCATIONS_VIEW = 'locations-view';
  static readonly PERMISSION_LOCATIONS_DELETE = 'locations-delete';
  static readonly PERMISSION_REPORTS_HOME = 'reports-home';
  static readonly PERMISSION_REPORTS_UPLOAD = 'reports-upload';
  static readonly PERMISSION_PLANNINGTASK_HOME = 'planning-tasks-home';
  static readonly PERMISSION_PLANNINGTASK_ADD = 'planning-tasks-add';
  static readonly PERMISSION_PLANNINGTASK_EDIT = 'planning-tasks-edit';
  static readonly PERMISSION_PLANNINGTASK_VIEW = 'planning-tasks-view';
  static readonly PERMISSION_PLANNINGTASK_DELETE = 'planning-tasks-delete';
  static readonly PERMISSION_ASSIGNATION = 'assignation';
  static readonly PERMISSION_SCHEDULER = 'scheduler';
  static readonly PERMISSION_PLANNINGTASKINCIDENCE_HOME = 'planning-task-incidences-home';
  static readonly PERMISSION_PLANNINGTASKINCIDENCE_ADD = 'planning-task-incidences-add';
  static readonly PERMISSION_PLANNINGTASKINCIDENCE_EDIT = 'planning-task-incidences-edit';
  static readonly PERMISSION_PLANNINGTASKINCIDENCE_VIEW = 'planning-task-incidences-view';
  static readonly PERMISSION_PLANNINGTASKINCIDENCE_DELETE = 'planning-task-incidences-delete';
  static readonly PERMISSION_BASES_HOME = 'bases-home';
  static readonly PERMISSION_BASES_ADD = 'bases-add';
  static readonly PERMISSION_BASES_EDIT = 'bases-edit';
  static readonly PERMISSION_BASES_VIEW = 'bases-view';
  static readonly PERMISSION_BASES_DELETE = 'bases-delete';
  static readonly PERMISSION_HISTORY_ORDERS_LIST = 'history-orders-list';
  static readonly PERMISSION_HISTORY_ORDERS_VIEW = 'history-orders-view';
  static readonly PERMISSION_HISTORY_ORDERS_UNHISTORY = 'history-orders-unhistory';
  static readonly PERMISSION_HISTORY_ORDERS_EXPORT = 'history-orders-export';
  static readonly PERMISSION_HISTORY_CHARGE_ORDERS_LIST = 'history-charge-orders-list';
  static readonly PERMISSION_HISTORY_CHARGE_ORDERS_VIEW = 'history-charge-orders-view';
  static readonly PERMISSION_HISTORY_CHARGE_ORDERS_UNHISTORY = 'history-charge-orders-unhistory';
  static readonly PERMISSION_HISTORY_CHARGE_ORDERS_EXPORT = 'history-charge-orders-export';
  static readonly PERMISSION_HISTORY_PLANNINGS_LIST = 'history-plannings-list';
  static readonly PERMISSION_HISTORY_PLANNINGS_VIEW = 'history-plannings-view';
  static readonly PERMISSION_HISTORY_PLANNINGS_UNHISTORY = 'history-plannings-unhistory';
  static readonly PERMISSION_HISTORY_PLANNINGS_EXPORT = 'history-plannings-export';
  static readonly PERMISSION_TRACE = 'trace';


  static readonly ACTION_ASSING = 0;
}
