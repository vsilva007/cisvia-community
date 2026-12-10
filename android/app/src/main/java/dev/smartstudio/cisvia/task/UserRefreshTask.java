package dev.smartstudio.cisvia.task;

import dev.smartstudio.cisvia.activity.*;
import dev.smartstudio.cisvia.api.*;
import dev.smartstudio.cisvia.remote.APIBuilder;
import retrofit2.Call;

public final class UserRefreshTask extends ApiTask<Login> {
  private final MainActivity delegate;
  private final String userId;

  public UserRefreshTask(MainActivity delegate, String userId) {
    super(delegate);
    this.delegate = delegate;
    this.userId = userId;
  }

  @Override
  protected Call<Login> request() {
    return APIBuilder.getAPIService().refreshUser(userId);
  }

  @Override
  protected void onSuccess(Login value) {
    delegate.updateLoginData(value);
  }

  @Override
  protected void onFailure(int code) {
    delegate.refreshFailed();
  }
}
