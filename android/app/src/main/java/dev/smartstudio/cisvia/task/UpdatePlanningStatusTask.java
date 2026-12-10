package dev.smartstudio.cisvia.task;

import dev.smartstudio.cisvia.activity.*;
import dev.smartstudio.cisvia.api.*;
import dev.smartstudio.cisvia.remote.APIBuilder;
import retrofit2.Call;

public final class UpdatePlanningStatusTask extends ApiTask<Planning> {
  private final WorkDetailActivity delegate;
  private final String planningId;
  private final int status;
  private final String userId;

  public UpdatePlanningStatusTask(
      WorkDetailActivity delegate, String planningId, int status, String userId) {
    super(delegate);
    this.delegate = delegate;
    this.planningId = planningId;
    this.status = status;
    this.userId = userId;
  }

  @Override
  protected Call<Planning> request() {
    return APIBuilder.getAPIService().updatePlanningStatus(planningId, status, userId);
  }

  @Override
  protected void onSuccess(Planning value) {
    delegate.processUpdatePlanningStatus_ResponseOk();
  }

  @Override
  protected void onFailure(int code) {
    delegate.processUpdatePlanningStatus_ResponseKo(code);
  }
}
