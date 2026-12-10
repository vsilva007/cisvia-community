package dev.smartstudio.cisvia.task;

import dev.smartstudio.cisvia.activity.*;
import dev.smartstudio.cisvia.api.*;
import dev.smartstudio.cisvia.remote.APIBuilder;
import retrofit2.Call;

public final class GetPlanningsToApproveTask extends ApiTask<Planning[]> {
  private final PendingActivity delegate;
  private final String userId;

  public GetPlanningsToApproveTask(PendingActivity delegate, String userId) {
    super(delegate);
    this.delegate = delegate;
    this.userId = userId;
  }

  @Override
  protected Call<Planning[]> request() {
    return APIBuilder.getAPIService().getPlanningsToApprove(userId);
  }

  @Override
  protected void onSuccess(Planning[] value) {
    delegate.displayList(value);
  }

  @Override
  protected void onFailure(int code) {
    delegate.loadFailed();
  }
}
