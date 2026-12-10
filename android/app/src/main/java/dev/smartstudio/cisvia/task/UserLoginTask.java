package dev.smartstudio.cisvia.task;

import dev.smartstudio.cisvia.activity.*;
import dev.smartstudio.cisvia.api.*;
import dev.smartstudio.cisvia.remote.APIBuilder;
import java.util.HashMap;
import retrofit2.Call;

public final class UserLoginTask extends ApiTask<Login> {
  private final LoginActivity delegate;
  private final String login;
  private final String password;

  public UserLoginTask(LoginActivity delegate, String login, String password) {
    super(delegate);
    this.delegate = delegate;
    this.login = login;
    this.password = password;
  }

  @Override
  protected Call<Login> request() {
    HashMap<String, Object> params = new HashMap<>();
    params.put("login", login);
    params.put("password", password);
    return APIBuilder.getAPIService().login(params);
  }

  @Override
  protected void onSuccess(Login value) {
    delegate.loginSucceeded(value, login, password);
  }

  @Override
  protected void onFailure(int code) {
    delegate.loginFailed(code);
  }
}
