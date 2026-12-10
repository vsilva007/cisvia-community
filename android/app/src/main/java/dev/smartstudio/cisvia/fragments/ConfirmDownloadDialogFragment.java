package dev.smartstudio.cisvia.fragments;

import static dev.smartstudio.cisvia.utils.Constants.KEY_PLANNING_TASK;

import android.os.Bundle;
import dev.smartstudio.cisvia.api.PlanningTask;

public class ConfirmDownloadDialogFragment extends QuantityDialogFragment {
  @Override
  protected boolean loading() {
    return true;
  }

  public static ConfirmDownloadDialogFragment newInstance(PlanningTask task) {
    ConfirmDownloadDialogFragment dialog = new ConfirmDownloadDialogFragment();
    Bundle args = new Bundle();
    args.putSerializable(KEY_PLANNING_TASK, task);
    dialog.setArguments(args);
    return dialog;
  }
}
