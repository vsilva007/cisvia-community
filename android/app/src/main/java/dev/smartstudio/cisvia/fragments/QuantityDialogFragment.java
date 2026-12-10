package dev.smartstudio.cisvia.fragments;

import static dev.smartstudio.cisvia.utils.Constants.KEY_PLANNING_TASK;

import android.app.Dialog;
import android.content.DialogInterface;
import android.os.Bundle;
import android.text.Editable;
import android.text.TextWatcher;
import android.view.View;
import android.widget.EditText;
import android.widget.TextView;
import androidx.annotation.NonNull;
import androidx.appcompat.app.AlertDialog;
import androidx.fragment.app.DialogFragment;
import com.google.android.material.dialog.MaterialAlertDialogBuilder;
import dev.smartstudio.cisvia.R;
import dev.smartstudio.cisvia.api.PlanningTask;
import dev.smartstudio.cisvia.utils.QuantityParser;
import dev.smartstudio.cisvia.utils.StatusRenderer;

public abstract class QuantityDialogFragment extends DialogFragment {
  protected abstract boolean loading();

  @NonNull
  @Override
  public Dialog onCreateDialog(Bundle state) {
    PlanningTask task = (PlanningTask) requireArguments().getSerializable(KEY_PLANNING_TASK);
    View content =
        getLayoutInflater()
            .inflate(
                loading()
                    ? R.layout.fragment_confirm_download_dialog
                    : R.layout.fragment_confirm_unload_dialog,
                null);
    ((TextView) content.findViewById(R.id.task_product))
        .setText(StatusRenderer.text(task.getProduct()));
    if (loading()) {
      ((TextView) content.findViewById(R.id.task_chargeOrderCode))
          .setText(StatusRenderer.text(task.getChargeOrderCode()));
      ((TextView) content.findViewById(R.id.task_terminal))
          .setText(StatusRenderer.text(task.getTerminalName()));
    } else {
      ((TextView) content.findViewById(R.id.task_client))
          .setText(StatusRenderer.text(task.getClientName()));
      ((TextView) content.findViewById(R.id.task_location))
          .setText(StatusRenderer.text(task.getLocationName()));
    }
    EditText quantity = content.findViewById(R.id.task_quantity);
    quantity.addTextChangedListener(
        new TextWatcher() {
          @Override
          public void beforeTextChanged(CharSequence s, int start, int count, int after) {}

          @Override
          public void onTextChanged(CharSequence s, int start, int before, int count) {
            quantity.setError(null);
          }

          @Override
          public void afterTextChanged(Editable s) {}
        });
    AlertDialog dialog =
        new MaterialAlertDialogBuilder(requireContext())
            .setTitle(loading() ? R.string.dialog_download_title : R.string.dialog_unload_title)
            .setView(content)
            .setPositiveButton(R.string.confirm, null)
            .setNegativeButton(R.string.cancel, (d, which) -> target().dialogCancelled())
            .setNeutralButton(R.string.incidence, (d, which) -> target().startIncidenceActivity())
            .create();
    dialog.setOnShowListener(
        ignored ->
            dialog
                .getButton(AlertDialog.BUTTON_POSITIVE)
                .setOnClickListener(
                    button -> {
                      try {
                        double value = QuantityParser.parse(quantity.getText().toString());
                        dialog.getButton(AlertDialog.BUTTON_POSITIVE).setEnabled(false);
                        target().executePlanningTaskStatusUpdate(value);
                        dismiss();
                      } catch (IllegalArgumentException error) {
                        quantity.setError(getString(R.string.error_quantity));
                        quantity.requestFocus();
                      }
                    }));
    return dialog;
  }

  private TaskDetailFragment target() {
    return (TaskDetailFragment) requireParentFragment();
  }

  @Override
  public void onCancel(@NonNull DialogInterface dialog) {
    super.onCancel(dialog);
    target().dialogCancelled();
  }
}
