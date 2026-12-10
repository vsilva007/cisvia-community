package dev.smartstudio.cisvia.view;

import android.content.Context;
import android.util.AttributeSet;
import androidx.core.widget.NestedScrollView;

/** Keeps custom dialog content scrollable while leaving room for stacked action buttons. */
public final class DialogContentScrollView extends NestedScrollView {
  public DialogContentScrollView(Context context, AttributeSet attributes) {
    super(context, attributes);
  }

  @Override
  protected void onMeasure(int widthMeasureSpec, int heightMeasureSpec) {
    int limit =
        Math.round(
            getResources().getConfiguration().screenHeightDp
                * getResources().getDisplayMetrics().density
                * 0.25f);
    int mode = MeasureSpec.getMode(heightMeasureSpec);
    if (mode != MeasureSpec.UNSPECIFIED) {
      limit = Math.min(limit, MeasureSpec.getSize(heightMeasureSpec));
    }
    super.onMeasure(widthMeasureSpec, MeasureSpec.makeMeasureSpec(limit, MeasureSpec.AT_MOST));
  }
}
