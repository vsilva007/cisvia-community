package dev.smartstudio.cisvia.fragments;

import static dev.smartstudio.cisvia.utils.Constants.*;

import android.app.Activity;
import android.content.Intent;
import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.Button;
import android.widget.TextView;
import android.widget.Toast;
import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.cardview.widget.CardView;
import androidx.fragment.app.Fragment;
import androidx.viewpager.widget.ViewPager;
import dev.smartstudio.cisvia.R;
import dev.smartstudio.cisvia.activity.IncidenceActivity;
import dev.smartstudio.cisvia.api.*;
import dev.smartstudio.cisvia.task.*;
import dev.smartstudio.cisvia.utils.StatusRenderer;
import java.text.NumberFormat;

public class TaskDetailFragment extends Fragment {
  private static final int INCIDENCE_REQUEST = 1;
  private Planning planning;
  private PlanningTask task;
  private ChargeOrder[] charges;
  private Login login;
  private View content;
  private int page;
  private int nextStatus;
  private boolean busy;
  private boolean mustReload;
  private ApiTask<?> request;

  public static TaskDetailFragment newInstance(
      int page,
      Planning planning,
      PlanningTask task,
      PlanningTask previous,
      ChargeOrder[] charges,
      Login login) {
    TaskDetailFragment fragment = new TaskDetailFragment();
    Bundle args = new Bundle();
    args.putInt("page", page);
    args.putSerializable(KEY_PLANNING, planning);
    args.putSerializable(KEY_PLANNING_TASK, task);
    args.putSerializable(KEY_CHARGE_ORDERS_FOR_PLANNING, charges);
    args.putSerializable(KEY_LOGIN, login);
    fragment.setArguments(args);
    return fragment;
  }

  @Override
  public void onCreate(Bundle state) {
    super.onCreate(state);
    Bundle args = requireArguments();
    planning = (Planning) args.getSerializable(KEY_PLANNING);
    task = (PlanningTask) args.getSerializable(KEY_PLANNING_TASK);
    charges = (ChargeOrder[]) args.getSerializable(KEY_CHARGE_ORDERS_FOR_PLANNING);
    login = (Login) args.getSerializable(KEY_LOGIN);
    page = args.getInt("page");
    mustReload = state != null && state.getBoolean("needs_reload");
  }

  @Override
  public View onCreateView(@NonNull LayoutInflater inflater, ViewGroup parent, Bundle state) {
    content = inflater.inflate(R.layout.fragment_task_detail, parent, false);
    return content;
  }

  @Override
  public void onViewCreated(@NonNull View view, @Nullable Bundle state) {
    super.onViewCreated(view, state);
    if (task == null || planning == null || login == null) {
      requireActivity().finish();
      return;
    }
    put(
        R.id.task_type,
        getString(
            task.getType() != null && task.getType() == 1 ? R.string.download : R.string.unload));
    put(R.id.task_product, task.getProduct());
    put(
        R.id.task_quantity,
        task.getQuantity() == null
            ? null
            : NumberFormat.getNumberInstance().format(task.getQuantity()) + " L");
    put(R.id.task_clientCode, task.getClientCode());
    put(R.id.task_chargeOrderCode, task.getChargeOrderCode());
    put(R.id.task_client, task.getClientName());
    put(R.id.task_location, task.getLocationName());
    put(R.id.task_terminal, task.getTerminalName());
    put(R.id.task_caeNum, task.getCaeNum());
    put(R.id.task_caeName, task.getCaeName());
    put(R.id.task_address, task.getAddress());
    put(R.id.task_address2, task.getAddress());
    String coordinates =
        task.getLatitude() == null || task.getLongitude() == null
            ? null
            : task.getLatitude() + ", " + task.getLongitude();
    put(R.id.task_coordinates, coordinates);
    put(R.id.task_coordinates2, coordinates);
    int[] hide =
        task.getType() != null && task.getType() == 1
            ? new int[] {R.id.ll_client, R.id.ll_location, R.id.ll_address2, R.id.ll_coordinates2}
            : new int[] {
              R.id.ll_terminal,
              R.id.ll_caeNum,
              R.id.ll_caeName,
              R.id.ll_clientCode,
              R.id.ll_chargeOrderCode,
              R.id.ll_address,
              R.id.ll_coordinates
            };
    for (int id : hide) content.findViewById(id).setVisibility(View.GONE);
    renderActions();
  }

  private void put(int id, String value) {
    ((TextView) content.findViewById(id)).setText(StatusRenderer.text(value));
    if (id != R.id.task_type && (value == null || value.trim().isEmpty()))
      ((View) content.findViewById(id).getParent()).setVisibility(View.GONE);
  }

  private boolean finished(PlanningTask task) {
    return task.getStatus() != null
        && (task.getStatus() == PLANNINGTASK_STATUS_COMPLETE
            || task.getStatus() == PLANNINGTASK_STATUS_INCIDENCE);
  }

  private void renderActions() {
    Button start = content.findViewById(R.id.process_task_button),
        complete = content.findViewById(R.id.complete_task_button);
    start.setVisibility(View.GONE);
    complete.setVisibility(View.GONE);
    content.findViewById(R.id.action_progress).setVisibility(busy ? View.VISIBLE : View.GONE);
    if (busy) return;
    if (mustReload) {
      complete.setVisibility(View.VISIBLE);
      complete.setEnabled(true);
      complete.setText(R.string.refresh);
      complete.setOnClickListener(view -> requireActivity().finish());
      return;
    }
    if (finished(task)) {
      complete.setVisibility(View.VISIBLE);
      complete.setEnabled(false);
      complete.setText(
          task.getStatus() == PLANNINGTASK_STATUS_INCIDENCE
              ? R.string.incidence_registered
              : R.string.completed_task);
      return;
    }
    if (planning.getStatus() == null
        || (planning.getStatus() != PLANNING_STATUS_ACCEPTED
            && planning.getStatus() != PLANNING_STATUS_PROGRESS)) return;
    if (task.getStatus() != null && task.getStatus() == PLANNINGTASK_STATUS_NEW) {
      nextStatus = PLANNINGTASK_STATUS_PROGRESS;
      start.setVisibility(View.VISIBLE);
      start.setEnabled(true);
      start.setOnClickListener(view -> executePlanningTaskStatusUpdate(0));
    } else if (task.getStatus() != null && task.getStatus() == PLANNINGTASK_STATUS_PROGRESS) {
      nextStatus = PLANNINGTASK_STATUS_COMPLETE;
      complete.setText(R.string.complete_task);
      complete.setEnabled(true);
      complete.setVisibility(View.VISIBLE);
      complete.setOnClickListener(view -> confirmQuantity());
    }
  }

  private void confirmQuantity() {
    if (busy || mustReload || getChildFragmentManager().findFragmentByTag("quantity") != null)
      return;
    if (task.getType() != null && task.getType() == 1 && charges != null) {
      for (ChargeOrder charge : charges) {
        if (charge != null
            && java.util.Objects.equals(charge.getCode(), task.getChargeOrderCode())
            && charge.getStatus() != null
            && charge.getStatus() == CHARGE_ORDER_STATUS_EXPIRED) {
          new com.google.android.material.dialog.MaterialAlertDialogBuilder(requireContext())
              .setTitle(R.string.attention)
              .setMessage(R.string.can_load)
              .setPositiveButton(R.string.yes, (dialog, which) -> showQuantity())
              .setNegativeButton(R.string.no, (dialog, which) -> startIncidenceActivity())
              .show();
          return;
        }
      }
    }
    showQuantity();
  }

  private void showQuantity() {
    QuantityDialogFragment dialog =
        task.getType() != null && task.getType() == 1
            ? ConfirmDownloadDialogFragment.newInstance(task)
            : ConfirmUnloadDialogFragment.newInstance(task);
    dialog.show(getChildFragmentManager(), "quantity");
  }

  public void executePlanningTaskStatusUpdate(double quantity) {
    if (busy || mustReload || finished(task)) return;
    if (nextStatus == PLANNINGTASK_STATUS_COMPLETE
        && (!Double.isFinite(quantity) || quantity <= 0)) {
      Toast.makeText(requireContext(), R.string.error_quantity, Toast.LENGTH_LONG).show();
      return;
    }
    busy = true;
    renderActions();
    request =
        new UpdatePlanningTaskStatusTask(this, task.getId(), nextStatus, quantity, login.getId());
    request.execute();
  }

  public void processUpdatePlanningTaskStatus_ResponseOk() {
    busy = false;
    request = null;
    task.setStatus((long) nextStatus);
    planning.setStatus((long) PLANNING_STATUS_PROGRESS);
    StatusRenderer.render(requireActivity().findViewById(R.id.workStatus), planning.getStatus());
    renderActions();
    if (finished(task)) {
      int count = planning.getPlanningTasks().size();
      for (int offset = 1; offset < count; offset++) {
        int next = (page + offset) % count;
        if (!finished(planning.getPlanningTasks().get(next))) {
          ((ViewPager) requireActivity().findViewById(R.id.vpPager)).setCurrentItem(next, true);
          return;
        }
      }
      requireActivity().setResult(Activity.RESULT_OK);
      requireActivity().finish();
    }
  }

  public void processUpdatePlanningTaskStatus_ResponseKo(int code) {
    busy = false;
    request = null;
    mustReload = true;
    renderActions();
    Toast.makeText(
            requireContext(),
            code == 602
                ? R.string.error_accepting_pending_job_no_valid
                : code == 680 ? R.string.error_job_no_assigned : R.string.error_uncertain_save,
            Toast.LENGTH_LONG)
        .show();
  }

  public void dialogCancelled() {
    renderActions();
  }

  public void startIncidenceActivity() {
    if (busy || mustReload) return;
    startActivityForResult(
        new Intent(requireContext(), IncidenceActivity.class).putExtra(KEY_PLANNING_TASK, task),
        INCIDENCE_REQUEST);
  }

  @Override
  public void onActivityResult(int requestCode, int resultCode, @Nullable Intent data) {
    super.onActivityResult(requestCode, resultCode, data);
    if (requestCode != INCIDENCE_REQUEST
        || resultCode != Activity.RESULT_OK
        || data == null
        || busy) return;
    String details = data.getStringExtra(KEY_INCIDENCE_DETAILS);
    if (details == null || details.trim().isEmpty()) return;
    busy = true;
    renderActions();
    request = new CreatePlanningTaskIncidenceTask(this, details.trim(), task.getId());
    request.execute();
  }

  public void updatePlanningTaskToIncidence() {
    nextStatus = PLANNINGTASK_STATUS_INCIDENCE;
    request = new UpdatePlanningTaskStatusTask(this, task.getId(), nextStatus, 0, login.getId());
    request.execute();
  }

  public void processCreatePlanningTaskIncidence_ResponseKo() {
    processUpdatePlanningTaskStatus_ResponseKo(0);
  }

  @Override
  public void onSaveInstanceState(@NonNull Bundle state) {
    state.putBoolean("needs_reload", busy || mustReload);
    super.onSaveInstanceState(state);
  }

  @Override
  public void onDestroyView() {
    if (request != null) {
      request.cancel(true);
      mustReload = true;
    }
    busy = false;
    content = null;
    super.onDestroyView();
  }

  public CardView getCardView() {
    return content == null ? null : content.findViewById(R.id.cardView);
  }
}
