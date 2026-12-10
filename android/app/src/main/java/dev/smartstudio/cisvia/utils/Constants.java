package dev.smartstudio.cisvia.utils;

import android.content.Context;
import androidx.core.content.ContextCompat;
import dev.smartstudio.cisvia.R;
import java.util.HashMap;
import java.util.Map;

public class Constants {

  public static final String USER_PREFS = "USER_PREFERENCES";
  public static final String STORED_PREF_LOGIN = "login";
  public static final String STORED_PREF_PASS = "password";

  public static final String KEY_PLANNING = "PLANNING";
  public static final String KEY_PLANNING_TASK = "PLANNING_TASK";
  public static final String KEY_PLANNING_ID = "PLANNING_ID";
  public static final String KEY_LOGIN = "LOGIN";
  public static final String KEY_INCIDENCE_DETAILS = "INCIDENCE_DETAILS";
  public static final String KEY_CHARGE_ORDERS_FOR_PLANNING = "CHARGE_ORDERS_FOR_PLANNING";

  // START STATUSES -- TO REFACTOR GETTING INFO FROM SERVER

  // PLANNING
  public static final byte PLANNING_STATUS_NEW = 0;
  public static final byte PLANNING_STATUS_SENT = 1;
  public static final byte PLANNING_STATUS_DONE = 2;
  public static final byte PLANNING_STATUS_PROGRESS = 3;
  public static final byte PLANNING_STATUS_INCIDENCE = 4;
  public static final byte PLANNING_STATUS_COMPLETED = 5;
  public static final byte PLANNING_STATUS_ACCEPTED = 6;

  public static final Map<Long, String> PLANNING_STATUS =
      new HashMap<Long, String>() {
        {
          put(0L, "new");
          put(1L, "sent");
          put(2L, "done");
          put(3L, "progress");
          put(4L, "incidence");
          put(5L, "completed");
          put(6L, "accepted");
        }
      };

  public static int mapBadgeColor(Context context, long status) {
    int color;
    switch ((int) status) {
      case 0:
        color = ContextCompat.getColor(context, R.color.bg_blue_sky);
        break;
      case 1:
        color = ContextCompat.getColor(context, R.color.bg_orange);
        break;
      case 2:
        color = ContextCompat.getColor(context, R.color.bg_green);
        break;
      case 3:
        color = ContextCompat.getColor(context, R.color.bg_blue);
        break;
      case 4:
        color = ContextCompat.getColor(context, R.color.bg_red);
        break;
      case 5:
        color = ContextCompat.getColor(context, R.color.bg_green);
        break;
      case 6:
        color = ContextCompat.getColor(context, R.color.bg_yellow);
        break;
      default:
        color = ContextCompat.getColor(context, R.color.bg_blue_sky);
        break;
    }
    return color;
  }

  // PLANNING TASK
  public static final byte PLANNINGTASK_STATUS_NEW = 0;
  public static final byte PLANNINGTASK_STATUS_PROGRESS = 1;
  public static final byte PLANNINGTASK_STATUS_COMPLETE = 2;
  public static final byte PLANNINGTASK_STATUS_INCIDENCE = 3;
  public static final byte PLANNINGTASK_STATUS_END = -1; // status to control rendering

  public static final byte CHARGE_ORDER_STATUS_EXPIRED = 8;

  // END STATUSES -- TO REFACTOR GETTING INFO FROM SERVER

}
