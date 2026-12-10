package dev.smartstudio.cisvia.activity;

import static dev.smartstudio.cisvia.utils.Constants.KEY_LOGIN;

import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.view.inputmethod.EditorInfo;
import android.view.inputmethod.InputMethodManager;
import android.widget.EditText;
import android.widget.TextView;
import com.google.android.material.switchmaterial.SwitchMaterial;
import dev.smartstudio.cisvia.R;
import dev.smartstudio.cisvia.api.Login;
import dev.smartstudio.cisvia.task.UserLoginTask;
import dev.smartstudio.cisvia.utils.CredentialStore;

public class LoginActivity extends BaseActivity {
  private EditText username;
  private EditText password;
  private SwitchMaterial remember;
  private UserLoginTask request;
  private CredentialStore credentials;

  @Override
  protected void onCreate(Bundle state) {
    super.onCreate(state);
    setContentView(R.layout.activity_login);
    username = findViewById(R.id.login);
    password = findViewById(R.id.password);
    remember = findViewById(R.id.rememberme);
    credentials = new CredentialStore(this);
    findViewById(R.id.sign_in_button).setOnClickListener(view -> attemptLogin());
    password.setOnEditorActionListener(
        (view, action, event) -> {
          if (action == EditorInfo.IME_ACTION_DONE) {
            attemptLogin();
            return true;
          }
          return false;
        });
    remember.setOnCheckedChangeListener(
        (button, checked) -> {
          if (!checked) credentials.clear();
        });
    if (state == null) {
      String[] stored = credentials.read();
      if (stored != null) {
        remember.setChecked(true);
        username.setText(stored[0]);
        password.setText(stored[1]);
        attemptLogin();
      }
    }
  }

  private void attemptLogin() {
    if (request != null) return;
    username.setError(null);
    password.setError(null);
    String name = username.getText().toString().trim();
    String secret = password.getText().toString();
    if (name.isEmpty()) {
      username.setError(getString(R.string.error_field_required));
      username.requestFocus();
      return;
    }
    if (secret.isEmpty()) {
      password.setError(getString(R.string.error_field_required));
      password.requestFocus();
      return;
    }
    View focus = getCurrentFocus();
    if (focus != null)
      ((InputMethodManager) getSystemService(INPUT_METHOD_SERVICE))
          .hideSoftInputFromWindow(focus.getWindowToken(), 0);
    findViewById(R.id.login_error).setVisibility(View.GONE);
    showProgress(true);
    request = new UserLoginTask(this, name, secret);
    request.execute();
  }

  private void showProgress(boolean busy) {
    findViewById(R.id.login_progress).setVisibility(busy ? View.VISIBLE : View.GONE);
    findViewById(R.id.sign_in_button).setEnabled(!busy);
    username.setEnabled(!busy);
    password.setEnabled(!busy);
    remember.setEnabled(!busy);
  }

  public void loginSucceeded(Login login, String name, String secret) {
    request = null;
    showProgress(false);
    boolean driver =
        login != null
            && login.getId() != null
            && login.getRole() != null
            && login.getRole().getPermissions() != null
            && login.getRole().getPermissions().stream()
                .anyMatch(
                    permission -> permission != null && "driver".equals(permission.getName()));
    if (!driver) {
      credentials.clear();
      error(R.string.error_driver_required);
      return;
    }
    if (remember.isChecked()) credentials.save(name, secret);
    else credentials.clear();
    startActivity(
        new Intent(this, MainActivity.class)
            .putExtra(KEY_LOGIN, login)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK));
    finish();
  }

  public void loginFailed(int code) {
    request = null;
    showProgress(false);
    if (code == 401 || code == 403 || code == 406) {
      credentials.clear();
      error(R.string.error_incorrect_credentials);
    } else error(R.string.error_network);
  }

  private void error(int message) {
    TextView error = findViewById(R.id.login_error);
    error.setText(message);
    error.setVisibility(View.VISIBLE);
  }
}
