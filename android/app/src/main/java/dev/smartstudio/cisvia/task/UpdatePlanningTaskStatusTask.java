package dev.smartstudio.cisvia.task;

import dev.smartstudio.cisvia.activity.*;
import dev.smartstudio.cisvia.api.*;
import dev.smartstudio.cisvia.fragments.TaskDetailFragment;
import dev.smartstudio.cisvia.remote.APIBuilder;
import retrofit2.Call;

public final class UpdatePlanningTaskStatusTask extends ApiTask<PlanningTask> {
  private final TaskDetailFragment delegate;
  private final String planningTaskId;
  private final int status;
  private final double quantity;
  private final String userId;

  public UpdatePlanningTaskStatusTask(
      TaskDetailFragment delegate,
      String planningTaskId,
      int status,
      double quantity,
      String userId) {
    super(delegate.getViewLifecycleOwner());
    this.delegate = delegate;
    this.planningTaskId = planningTaskId;
    this.status = status;
    this.quantity = quantity;
    this.userId = userId;
  }

  @Override
  protected Call<PlanningTask> request() {
    return APIBuilder.getAPIService()
        .updatePlanningTaskStatus(planningTaskId, status, quantity, userId);
  }

  @Override
  protected void onSuccess(PlanningTask value) {
    delegate.processUpdatePlanningTaskStatus_ResponseOk();
  }

  @Override
  protected void onFailure(int code) {
    delegate.processUpdatePlanningTaskStatus_ResponseKo(code);
  }
}
