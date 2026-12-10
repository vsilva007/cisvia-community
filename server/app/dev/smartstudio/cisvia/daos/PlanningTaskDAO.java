package dev.smartstudio.cisvia.daos;

import dev.smartstudio.cisvia.exceptions.ObjectNotFoundException;
import dev.smartstudio.cisvia.models.BaseModel;
import dev.smartstudio.cisvia.models.PlanningTask;

import java.util.List;
import java.util.UUID;

public class PlanningTaskDAO extends BaseDAO<PlanningTask> {
	@Override
	public Class<?> getEntityClass() {
		return PlanningTask.class;
	}

	public BaseModel[] findWithPlanningId(UUID planningId) throws ObjectNotFoundException {
		List<BaseModel> modelList = (List<BaseModel>) this.find.query().where().eq("planning_id", planningId).findList();
		if (modelList != null) {
			return modelList.toArray(new BaseModel[modelList.size()]);
		} else {
			throw new ObjectNotFoundException(getEntityClass().getSimpleName());
		}
	}
}
