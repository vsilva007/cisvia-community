package dev.smartstudio.cisvia.fragments;

import static dev.smartstudio.cisvia.utils.Constants.KEY_PLANNING_TASK;

import android.os.Bundle;
import dev.smartstudio.cisvia.api.PlanningTask;

public class ConfirmUnloadDialogFragment extends QuantityDialogFragment {
  @Override
  protected boolean loading() {
    return false;
  }

  public static ConfirmUnloadDialogFragment newInstance(PlanningTask task) {
    ConfirmUnloadDialogFragment dialog = new ConfirmUnloadDialogFragment();
    Bundle args = new Bundle();
    args.putSerializable(KEY_PLANNING_TASK, task);
    dialog.setArguments(args);
    return dialog;
  }
}
