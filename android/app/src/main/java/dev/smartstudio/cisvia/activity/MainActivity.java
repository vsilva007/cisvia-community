package dev.smartstudio.cisvia.activity;

import static dev.smartstudio.cisvia.utils.Constants.KEY_LOGIN;

import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.TextView;
import androidx.appcompat.app.ActionBarDrawerToggle;
import androidx.drawerlayout.widget.DrawerLayout;
import androidx.swiperefreshlayout.widget.SwipeRefreshLayout;
import com.google.android.material.appbar.MaterialToolbar;
import com.google.android.material.dialog.MaterialAlertDialogBuilder;
import com.google.android.material.navigation.NavigationView;
import dev.smartstudio.cisvia.R;
import dev.smartstudio.cisvia.api.Login;
import dev.smartstudio.cisvia.task.UserRefreshTask;
import dev.smartstudio.cisvia.utils.CredentialStore;

public class MainActivity extends BaseActivity {
  private Login login;
  private UserRefreshTask request;
  private SwipeRefreshLayout refresh;

  @Override
  protected void onCreate(Bundle state) {
    super.onCreate(state);
    setContentView(R.layout.activity_main);
    login = requireLogin();
    if (login == null) return;
    refresh = findViewById(R.id.pullToRefresh);
    refresh.setColorSchemeResources(R.color.colorPrimary);
    refresh.setOnRefreshListener(this::refreshData);
    findViewById(R.id.refresh_button).setOnClickListener(view -> refreshData());
    findViewById(R.id.work).setOnClickListener(view -> open(WorkActivity.class));
    findViewById(R.id.pending).setOnClickListener(view -> open(PendingActivity.class));
    DrawerLayout drawer = findViewById(R.id.drawer_layout);
    MaterialToolbar toolbar = findViewById(R.id.toolbar);
    ActionBarDrawerToggle toggle =
        new ActionBarDrawerToggle(
            this,
            drawer,
            toolbar,
            R.string.navigation_drawer_open,
            R.string.navigation_drawer_close);
    drawer.addDrawerListener(toggle);
    toggle.syncState();
    ((NavigationView) findViewById(R.id.nav_view))
        .setNavigationItemSelectedListener(
            item -> {
              drawer.closeDrawers();
              if (item.getItemId() == R.id.action_work) open(WorkActivity.class);
              else if (item.getItemId() == R.id.action_pending) open(PendingActivity.class);
              else if (item.getItemId() == R.id.action_logout)
                new MaterialAlertDialogBuilder(this)
                    .setTitle(R.string.logout_title)
                    .setMessage(R.string.logout_message)
                    .setNegativeButton(R.string.cancel, null)
                    .setPositiveButton(R.string.action_logout, (dialog, which) -> logout())
                    .show();
              return true;
            });
    render();
  }

  @Override
  protected void onResume() {
    super.onResume();
    if (login != null) refreshData();
  }

  private void open(Class<?> activity) {
    startActivity(new Intent(this, activity).putExtra(KEY_LOGIN, login));
  }

  private void refreshData() {
    if (request != null) return;
    refresh.setRefreshing(true);
    findViewById(R.id.home_error).setVisibility(View.GONE);
    request = new UserRefreshTask(this, login.getId());
    request.execute();
  }

  public void updateLoginData(Login value) {
    request = null;
    refresh.setRefreshing(false);
    if (value == null || value.getId() == null) {
      refreshFailed();
      return;
    }
    login = value;
    render();
  }

  public void refreshFailed() {
    request = null;
    refresh.setRefreshing(false);
    TextView error = findViewById(R.id.home_error);
    error.setText(R.string.error_network);
    error.setVisibility(View.VISIBLE);
  }

  private void render() {
    ((TextView) findViewById(R.id.username))
        .setText(
            getString(
                    R.string.driver_name,
                    login.getName() == null ? "" : login.getName(),
                    login.getSurname() == null ? "" : login.getSurname())
                .trim());
    ((TextView) findViewById(R.id.workCount))
        .setText(String.valueOf(login.getPlanningsToExecute()));
    ((TextView) findViewById(R.id.pendingCount))
        .setText(String.valueOf(login.getPlanningsToApprove()));
  }

  private void logout() {
    dev.smartstudio.cisvia.remote.RetrofitClient.logout();
    if (request != null) request.cancel(true);
    new CredentialStore(this).clear();
    startActivity(
        new Intent(this, LoginActivity.class)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK));
    finish();
  }
}
