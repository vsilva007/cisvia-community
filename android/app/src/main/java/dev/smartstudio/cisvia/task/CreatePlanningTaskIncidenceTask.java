package dev.smartstudio.cisvia.task;

import dev.smartstudio.cisvia.activity.*;
import dev.smartstudio.cisvia.api.*;
import dev.smartstudio.cisvia.fragments.TaskDetailFragment;
import dev.smartstudio.cisvia.remote.APIBuilder;
import java.util.HashMap;
import retrofit2.Call;

public final class CreatePlanningTaskIncidenceTask extends ApiTask<PlanningTaskIncidence> {
  private final TaskDetailFragment delegate;
  private final String notes;
  private final String planningTaskId;

  public CreatePlanningTaskIncidenceTask(
      TaskDetailFragment delegate, String notes, String planningTaskId) {
    super(delegate.getViewLifecycleOwner());
    this.delegate = delegate;
    this.notes = notes;
    this.planningTaskId = planningTaskId;
  }

  @Override
  protected Call<PlanningTaskIncidence> request() {
    HashMap<String, Object> params = new HashMap<>();
    params.put("notes", notes);
    HashMap<String, Object> task = new HashMap<>();
    task.put("id", planningTaskId);
    params.put("planningTask", task);
    return APIBuilder.getAPIService().createPlanningTaskIncidence(params);
  }

  @Override
  protected void onSuccess(PlanningTaskIncidence value) {
    delegate.updatePlanningTaskToIncidence();
  }

  @Override
  protected void onFailure(int code) {
    delegate.processCreatePlanningTaskIncidence_ResponseKo();
  }
}
