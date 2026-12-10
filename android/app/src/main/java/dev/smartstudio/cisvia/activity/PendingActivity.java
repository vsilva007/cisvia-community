package dev.smartstudio.cisvia.activity;

import dev.smartstudio.cisvia.api.Planning;
import dev.smartstudio.cisvia.task.ApiTask;
import dev.smartstudio.cisvia.task.GetPlanningsToApproveTask;

public class PendingActivity extends PlanningListActivity {
  @Override
  protected boolean pending() {
    return true;
  }

  @Override
  protected ApiTask<Planning[]> fetch() {
    return new GetPlanningsToApproveTask(this, login.getId());
  }
}
