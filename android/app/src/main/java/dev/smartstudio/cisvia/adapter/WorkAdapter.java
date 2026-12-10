package dev.smartstudio.cisvia.adapter;

import static dev.smartstudio.cisvia.utils.DateUtils.formatTimestampToDateTimeString;

import android.content.Context;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.BaseAdapter;
import android.widget.TextView;
import androidx.appcompat.app.AppCompatActivity;
import dev.smartstudio.cisvia.R;
import dev.smartstudio.cisvia.api.Planning;
import dev.smartstudio.cisvia.utils.StatusRenderer;
import java.util.ArrayList;
import java.util.List;

public class WorkAdapter extends BaseAdapter {
  private List<Planning> items = new ArrayList<>();
  private final LayoutInflater inflater;

  public WorkAdapter(Context context, AppCompatActivity ignored) {
    inflater = LayoutInflater.from(context);
  }

  @Override
  public int getCount() {
    return items.size();
  }

  @Override
  public Planning getItem(int position) {
    return items.get(position);
  }

  @Override
  public long getItemId(int position) {
    return position;
  }

  @Override
  public View getView(int position, View view, ViewGroup parent) {
    if (view == null) view = inflater.inflate(R.layout.row_work, parent, false);
    Planning planning = getItem(position);
    ((TextView) view.findViewById(R.id.workId)).setText(StatusRenderer.text(planning.getFid()));
    StatusRenderer.render(view.findViewById(R.id.workStatus), planning.getStatus());
    ((TextView) view.findViewById(R.id.workDate))
        .setText(
            planning.getTsStart() == null
                ? "—"
                : formatTimestampToDateTimeString(planning.getTsStart()));
    return view;
  }

  public void setList(List<Planning> values) {
    items = new ArrayList<>(values);
  }
}
