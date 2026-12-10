package dev.smartstudio.cisvia.utils;

import android.content.Context;

public class RenderUtils {

  public static int dp2px(Context context, float dips) {
    return (int) (dips * context.getResources().getDisplayMetrics().density + 0.5f);
  }
}
