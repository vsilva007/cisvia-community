package dev.smartstudio.cisvia.task;

import dev.smartstudio.cisvia.activity.*;
import dev.smartstudio.cisvia.api.*;
import dev.smartstudio.cisvia.remote.APIBuilder;
import retrofit2.Call;

public final class GetPlanningsToExecuteTask extends ApiTask<Planning[]> {
  private final WorkActivity delegate;
  private final String userId;

  public GetPlanningsToExecuteTask(WorkActivity delegate, String userId) {
    super(delegate);
    this.delegate = delegate;
    this.userId = userId;
  }

  @Override
  protected Call<Planning[]> request() {
    return APIBuilder.getAPIService().getPlanningsToExecute(userId);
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
