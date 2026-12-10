package dev.smartstudio.cisvia.activity;

import dev.smartstudio.cisvia.api.Planning;
import dev.smartstudio.cisvia.task.ApiTask;
import dev.smartstudio.cisvia.task.GetPlanningsToExecuteTask;

public class WorkActivity extends PlanningListActivity {
  @Override
  protected boolean pending() {
    return false;
  }

  @Override
  protected ApiTask<Planning[]> fetch() {
    return new GetPlanningsToExecuteTask(this, login.getId());
  }
}
