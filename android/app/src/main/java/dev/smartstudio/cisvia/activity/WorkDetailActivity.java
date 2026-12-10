package dev.smartstudio.cisvia.activity;

import static dev.smartstudio.cisvia.utils.Constants.*;
import static dev.smartstudio.cisvia.utils.DateUtils.formatTimestampToDateTimeString;

import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.TextView;
import android.widget.Toast;
import androidx.viewpager.widget.ViewPager;
import dev.smartstudio.cisvia.R;
import dev.smartstudio.cisvia.adapter.WorkDetailAdapter;
import dev.smartstudio.cisvia.api.*;
import dev.smartstudio.cisvia.task.*;
import dev.smartstudio.cisvia.utils.StatusRenderer;
import java.util.ArrayList;

public class WorkDetailActivity extends BaseActivity {
  public static final int RESULT_INVALID = 9;
  private Planning planning;
  private Login login;
  private GetChargeOrdersForPlanningTask chargeRequest;
  private UpdatePlanningStatusTask updateRequest;
  private boolean accepting;
  private ViewPager pager;

  @Override
  protected void onCreate(Bundle state) {
    super.onCreate(state);
    setContentView(R.layout.activity_work_detail);
    login = requireLogin();
    if (login == null) return;
    planning =
        (Planning)
            (state == null
                ? getIntent().getSerializableExtra(KEY_PLANNING)
                : state.getSerializable(KEY_PLANNING));
    if (planning == null || planning.getOrder() == null || planning.getOrder().getId() == null) {
      Toast.makeText(this, R.string.error_display_planning_details, Toast.LENGTH_LONG).show();
      finish();
      return;
    }
    if (planning.getPlanningTasks() == null) planning.setPlanningTasks(new ArrayList<>());
    ((TextView) findViewById(R.id.workId)).setText(StatusRenderer.text(planning.getFid()));
    StatusRenderer.render(findViewById(R.id.workStatus), planning.getStatus());
    findViewById(R.id.show_order_details)
        .setOnClickListener(
            view -> {
              String message =
                  getString(R.string.notes)
                      + "\n"
                      + StatusRenderer.text(planning.getNotes())
                      + "\n\n"
                      + getString(R.string.start_date)
                      + "\n"
                      + (planning.getTsStart() == null
                          ? "—"
                          : formatTimestampToDateTimeString(planning.getTsStart()))
                      + "\n\n"
                      + getString(R.string.end_date)
                      + "\n"
                      + (planning.getTsEnd() == null
                          ? "—"
                          : formatTimestampToDateTimeString(planning.getTsEnd()));
              new com.google.android.material.dialog.MaterialAlertDialogBuilder(this)
                  .setTitle(R.string.job_detail)
                  .setMessage(message)
                  .setPositiveButton(R.string.back, null)
                  .show();
            });
    ((TextView) findViewById(R.id.planningTasks))
        .setText(getString(R.string.task_count, planning.getPlanningTasks().size()));
    pager = findViewById(R.id.vpPager);
    pager.addOnPageChangeListener(
        new ViewPager.SimpleOnPageChangeListener() {
          @Override
          public void onPageSelected(int position) {
            updateNavigation();
          }
        });
    findViewById(R.id.previous_task)
        .setOnClickListener(view -> pager.setCurrentItem(pager.getCurrentItem() - 1, true));
    findViewById(R.id.next_task)
        .setOnClickListener(view -> pager.setCurrentItem(pager.getCurrentItem() + 1, true));
    findViewById(R.id.retry_button).setOnClickListener(view -> loadChargeOrders(true));
    findViewById(R.id.accept_pending)
        .setVisibility(
            planning.getStatus() != null && planning.getStatus() == PLANNING_STATUS_SENT
                ? View.VISIBLE
                : View.GONE);
    findViewById(R.id.accept_pending)
        .setOnClickListener(
            view -> {
              if (accepting || chargeRequest != null || updateRequest != null) return;
              accepting = true;
              loadChargeOrders(false);
            });
    loadChargeOrders(true);
  }

  @Override
  protected void onSaveInstanceState(Bundle state) {
    state.putSerializable(KEY_PLANNING, planning);
    super.onSaveInstanceState(state);
  }

  private void loadChargeOrders(boolean open) {
    if (chargeRequest != null) return;
    findViewById(R.id.accept_pending).setEnabled(false);
    findViewById(R.id.accept_progress).setVisibility(View.VISIBLE);
    findViewById(R.id.detail_error).setVisibility(View.GONE);
    findViewById(R.id.retry_button).setVisibility(View.GONE);
    chargeRequest = new GetChargeOrdersForPlanningTask(this, planning.getOrder().getId(), open);
    chargeRequest.execute();
  }

  public void chargeOrdersLoaded(ChargeOrder[] orders, boolean open) {
    chargeRequest = null;
    if (open) {
      pager.setAdapter(
          new WorkDetailAdapter(getSupportFragmentManager(), planning, orders, login, 0));
      int index = 0;
      while (index < planning.getPlanningTasks().size() - 1
          && isFinished(planning.getPlanningTasks().get(index))) index++;
      pager.setCurrentItem(index);
      updateNavigation();
      findViewById(R.id.accept_progress).setVisibility(View.GONE);
      findViewById(R.id.accept_pending).setEnabled(true);
      if (planning.getPlanningTasks().isEmpty())
        ((TextView) findViewById(R.id.planningTasks)).setText(R.string.no_tasks);
    } else if (accepting) {
      for (ChargeOrder order : orders) {
        if (order != null
            && order.getStatus() != null
            && order.getStatus() == CHARGE_ORDER_STATUS_EXPIRED) {
          accepting = false;
          chargeOrdersFailed();
          ((TextView) findViewById(R.id.detail_error)).setText(R.string.error_charge_order_expired);
          return;
        }
      }
      updateRequest =
          new UpdatePlanningStatusTask(
              this, planning.getId(), PLANNING_STATUS_ACCEPTED, login.getId());
      updateRequest.execute();
    }
  }

  private boolean isFinished(PlanningTask task) {
    return task.getStatus() != null
        && (task.getStatus() == PLANNINGTASK_STATUS_COMPLETE
            || task.getStatus() == PLANNINGTASK_STATUS_INCIDENCE);
  }

  private void updateNavigation() {
    int count = pager.getAdapter() == null ? 0 : pager.getAdapter().getCount();
    findViewById(R.id.task_navigation).setVisibility(count > 1 ? View.VISIBLE : View.GONE);
    findViewById(R.id.previous_task).setEnabled(pager.getCurrentItem() > 0);
    findViewById(R.id.next_task).setEnabled(pager.getCurrentItem() < count - 1);
  }

  public void chargeOrdersFailed() {
    chargeRequest = null;
    accepting = false;
    findViewById(R.id.accept_progress).setVisibility(View.GONE);
    findViewById(R.id.accept_pending).setEnabled(true);
    ((TextView) findViewById(R.id.detail_error)).setText(R.string.error_display_planning_details);
    findViewById(R.id.detail_error).setVisibility(View.VISIBLE);
    View error = findViewById(R.id.detail_error);
    error.post(
        () ->
            error.requestRectangleOnScreen(
                new android.graphics.Rect(0, 0, error.getWidth(), error.getHeight()), false));
    findViewById(R.id.retry_button).setVisibility(View.VISIBLE);
  }

  public void processUpdatePlanningStatus_ResponseOk() {
    updateRequest = null;
    accepting = false;
    setResult(RESULT_OK, new Intent().putExtra(KEY_PLANNING_ID, planning.getId()));
    finish();
  }

  public void processUpdatePlanningStatus_ResponseKo(int code) {
    updateRequest = null;
    accepting = false;
    findViewById(R.id.accept_progress).setVisibility(View.GONE);
    if (code == 602 || code == 680) {
      Toast.makeText(
              this,
              code == 602
                  ? R.string.error_accepting_pending_job_no_valid
                  : R.string.error_job_no_assigned,
              Toast.LENGTH_LONG)
          .show();
      setResult(RESULT_INVALID);
      finish();
    } else {
      // A timeout may occur after the server saved the acceptance: reload from the list.
      ((TextView) findViewById(R.id.detail_error)).setText(R.string.error_uncertain_save);
      findViewById(R.id.detail_error).setVisibility(View.VISIBLE);
      View error = findViewById(R.id.detail_error);
      error.post(
          () ->
              error.requestRectangleOnScreen(
                  new android.graphics.Rect(0, 0, error.getWidth(), error.getHeight()), false));
      findViewById(R.id.retry_button).setVisibility(View.VISIBLE);
      findViewById(R.id.retry_button).setOnClickListener(view -> finish());
    }
  }
}
