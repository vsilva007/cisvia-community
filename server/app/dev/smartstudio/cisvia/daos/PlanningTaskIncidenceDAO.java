package dev.smartstudio.cisvia.daos;

import dev.smartstudio.cisvia.exceptions.ObjectNotFoundException;
import dev.smartstudio.cisvia.models.BaseModel;
import dev.smartstudio.cisvia.models.PlanningTaskIncidence;

import java.util.List;
import java.util.UUID;

public class PlanningTaskIncidenceDAO extends BaseDAO<PlanningTaskIncidence> {
	@Override
	public Class<?> getEntityClass() {
		return PlanningTaskIncidence.class;
	}

    @Override
    public List<PlanningTaskIncidence> findAll() {
        return server.find(PlanningTaskIncidence.class)
            .fetch("planningTask")
            .fetch("planningTask.planning", "id,fid")
            .orderBy("created desc, id asc")
            .findList();
    }

	public BaseModel[] findWithPlanningTaskId(UUID planningTaskId) throws ObjectNotFoundException {
		List<BaseModel> modelList = (List<BaseModel>) this.find.query().where().eq("planning_task_id", planningTaskId).findList();
		if (modelList != null) {
			return modelList.toArray(new BaseModel[modelList.size()]);
		} else {
			throw new ObjectNotFoundException(getEntityClass().getSimpleName());
		}
	}
}
