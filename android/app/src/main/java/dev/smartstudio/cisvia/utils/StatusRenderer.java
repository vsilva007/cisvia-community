package dev.smartstudio.cisvia.utils;

import android.widget.TextView;
import dev.smartstudio.cisvia.R;

public final class StatusRenderer {
  private StatusRenderer() {}

  public static void render(TextView view, Long status) {
    int[] labels = {
      R.string.status_new,
      R.string.status_sent,
      R.string.status_done,
      R.string.status_progress,
      R.string.status_incidence,
      R.string.status_completed,
      R.string.status_accepted
    };
    int index = status == null ? -1 : status.intValue();
    view.setText(index >= 0 && index < labels.length ? labels[index] : R.string.status_unknown);
    view.setTextColor(Constants.mapBadgeColor(view.getContext(), index));
  }

  public static String text(String value) {
    return value == null || value.trim().isEmpty() ? "—" : value;
  }
}
