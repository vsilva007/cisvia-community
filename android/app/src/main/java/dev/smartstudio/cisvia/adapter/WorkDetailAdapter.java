package dev.smartstudio.cisvia.adapter;

import android.view.ViewGroup;
import androidx.cardview.widget.CardView;
import androidx.fragment.app.Fragment;
import androidx.fragment.app.FragmentManager;
import androidx.fragment.app.FragmentStatePagerAdapter;
import dev.smartstudio.cisvia.api.ChargeOrder;
import dev.smartstudio.cisvia.api.Login;
import dev.smartstudio.cisvia.api.Planning;
import dev.smartstudio.cisvia.api.PlanningTask;
import dev.smartstudio.cisvia.fragments.CardAdapter;
import dev.smartstudio.cisvia.fragments.TaskDetailFragment;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;

public class WorkDetailAdapter extends FragmentStatePagerAdapter implements CardAdapter {
  private int numberOfItems = 0;
  private Planning planning = null;
  private List<PlanningTask> planningTasks = null;
  private ChargeOrder[] chargeOrdersForPlanning = null;
  private Login login;

  private float mBaseElevation;
  private TaskDetailFragment[] mFragments;

  public WorkDetailAdapter(
      FragmentManager fragmentManager,
      Planning planning,
      ChargeOrder[] chargeOrdersForPlanning,
      Login login,
      float baseElevation) {
    super(fragmentManager, BEHAVIOR_RESUME_ONLY_CURRENT_FRAGMENT);
    this.planning = planning;
    this.planningTasks = planning.getPlanningTasks();
    this.numberOfItems = this.planningTasks.size();
    this.chargeOrdersForPlanning = chargeOrdersForPlanning;
    this.login = login;

    this.mFragments = new TaskDetailFragment[numberOfItems];
    this.mBaseElevation = baseElevation;

    Collections.sort(
        this.planningTasks,
        Comparator.comparing(
            PlanningTask::getPriority, Comparator.nullsLast(Comparator.naturalOrder())));
  }

  @Override
  public int getCount() {
    return numberOfItems;
  }

  @Override
  public Fragment getItem(int position) {
    // instanciate
    if (position == 0) {
      TaskDetailFragment tdf =
          TaskDetailFragment.newInstance(
              position,
              this.planning,
              this.planningTasks.get(position),
              null,
              this.chargeOrdersForPlanning,
              this.login);
      this.addCardFragment(position, tdf);
      return tdf;
    } else {
      TaskDetailFragment tdf =
          TaskDetailFragment.newInstance(
              position,
              this.planning,
              this.planningTasks.get(position),
              this.planningTasks.get(position - 1),
              this.chargeOrdersForPlanning,
              this.login);
      this.addCardFragment(position, tdf);
      return tdf;
    }
  }

  @Override
  public CharSequence getPageTitle(int position) {
    return this.planningTasks.get(position).getFid();
  }

  @Override
  public float getBaseElevation() {
    return mBaseElevation;
  }

  @Override
  public CardView getCardViewAt(int position) {
    if (mFragments.length == 0) return null;
    if (mFragments[position] == null) return null;

    return mFragments[position].getCardView();
  }

  public void addCardFragment(int position, TaskDetailFragment fragment) {
    mFragments[position] = fragment;
  }

  @Override
  public Object instantiateItem(ViewGroup container, int position) {
    Object fragment = super.instantiateItem(container, position);
    mFragments[position] = (TaskDetailFragment) fragment;
    return fragment;
  }
}
