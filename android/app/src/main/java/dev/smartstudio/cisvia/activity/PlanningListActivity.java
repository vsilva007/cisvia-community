package dev.smartstudio.cisvia.activity;

import static dev.smartstudio.cisvia.utils.Constants.*;

import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.ListView;
import androidx.swiperefreshlayout.widget.SwipeRefreshLayout;
import dev.smartstudio.cisvia.R;
import dev.smartstudio.cisvia.adapter.WorkAdapter;
import dev.smartstudio.cisvia.api.Login;
import dev.smartstudio.cisvia.api.Planning;
import dev.smartstudio.cisvia.task.ApiTask;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Comparator;

public abstract class PlanningListActivity extends BaseActivity {
  protected Login login;
  private WorkAdapter adapter;
  private ApiTask<Planning[]> request;
  private SwipeRefreshLayout refresh;

  protected abstract boolean pending();

  protected abstract ApiTask<Planning[]> fetch();

  @Override
  protected void onCreate(Bundle state) {
    super.onCreate(state);
    setContentView(pending() ? R.layout.activity_pending : R.layout.activity_work);
    login = requireLogin();
    if (login == null) return;
    adapter = new WorkAdapter(this, this);
    ListView list = findViewById(android.R.id.list);
    list.setAdapter(adapter);
    list.setOnItemClickListener(
        (parent, view, position, id) ->
            startActivity(
                new Intent(this, WorkDetailActivity.class)
                    .putExtra(KEY_LOGIN, login)
                    .putExtra(KEY_PLANNING, (Planning) adapter.getItem(position))));
    refresh = findViewById(R.id.pullToRefresh);
    refresh.setColorSchemeResources(R.color.colorPrimary);
    refresh.setOnChildScrollUpCallback((parent, child) -> list.canScrollVertically(-1));
    refresh.setOnRefreshListener(this::load);
    findViewById(R.id.retry_button).setOnClickListener(view -> load());
  }

  @Override
  protected void onResume() {
    super.onResume();
    if (login != null) load();
  }

  private void load() {
    if (request != null) return;
    findViewById(R.id.error_layout).setVisibility(View.GONE);
    findViewById(R.id.progress).setVisibility(adapter.getCount() == 0 ? View.VISIBLE : View.GONE);
    findViewById(pending() ? R.id.no_pending_layout : R.id.no_work_layout).setVisibility(View.GONE);
    refresh.setRefreshing(true);
    request = fetch();
    request.execute();
  }

  public void displayList(Planning[] values) {
    request = null;
    refresh.setRefreshing(false);
    findViewById(R.id.progress).setVisibility(View.GONE);
    ArrayList<Planning> list = new ArrayList<>(Arrays.asList(values));
    list.removeIf(value -> value == null);
    list.sort(
        Comparator.comparing(Planning::getTsStart, Comparator.nullsLast(Comparator.naturalOrder()))
            .thenComparing(Planning::getPriority, Comparator.nullsLast(Comparator.naturalOrder())));
    adapter.setList(list);
    adapter.notifyDataSetChanged();
    findViewById(pending() ? R.id.pending_layout : R.id.work_layout)
        .setVisibility(list.isEmpty() ? View.GONE : View.VISIBLE);
    findViewById(pending() ? R.id.no_pending_layout : R.id.no_work_layout)
        .setVisibility(list.isEmpty() ? View.VISIBLE : View.GONE);
  }

  public void loadFailed() {
    request = null;
    refresh.setRefreshing(false);
    findViewById(R.id.progress).setVisibility(View.GONE);
    findViewById(R.id.error_layout).setVisibility(View.VISIBLE);
  }
}
