package dev.smartstudio.cisvia.utils;

import java.text.DateFormat;
import java.util.Date;

public final class DateUtils {
  private DateUtils() {}

  public static String formatTimestampToDateTimeString(long timestamp) {
    return DateFormat.getDateTimeInstance(DateFormat.MEDIUM, DateFormat.SHORT)
        .format(new Date(timestamp));
  }

  public static String formatTimestampToDateString(long timestamp) {
    return DateFormat.getDateInstance(DateFormat.MEDIUM).format(new Date(timestamp));
  }
}
