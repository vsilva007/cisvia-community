package dev.smartstudio.cisvia.services;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import dev.smartstudio.cisvia.daos.PlanningTaskIncidenceDAO;
import dev.smartstudio.cisvia.exceptions.BadRequestException;
import dev.smartstudio.cisvia.exceptions.ObjectAlreadyExistException;
import dev.smartstudio.cisvia.exceptions.ObjectNotFoundException;
import dev.smartstudio.cisvia.models.BaseModel;
import dev.smartstudio.cisvia.models.Planning;
import dev.smartstudio.cisvia.models.PlanningTask;
import dev.smartstudio.cisvia.models.PlanningTaskIncidence;
import play.Logger;

import java.util.UUID;

public class PlanningTaskIncidenceService extends BaseService<PlanningTaskIncidenceDAO, PlanningTaskIncidence> {
	public PlanningTaskIncidenceDAO dao;
	private SequenceService sequenceService;
	private PlanningService planningService;
	private PlanningTaskService planningTaskService;

	public PlanningTaskIncidenceService(boolean onlyDao) {
		this.dao = new PlanningTaskIncidenceDAO();
		this.sequenceService = new SequenceService();
	}

	public PlanningTaskIncidenceService() {
		this.dao = new PlanningTaskIncidenceDAO();
		this.sequenceService = new SequenceService();
		this.planningService = new PlanningService(true);
		this.planningTaskService = new PlanningTaskService();
	}

	@Override
	PlanningTaskIncidenceDAO getDAO() {
		return this.dao;
	}

	public PlanningTaskIncidence create(JsonNode body) throws ObjectAlreadyExistException, BadRequestException, ObjectNotFoundException {
		PlanningTaskIncidence planningTaskIncidence = new PlanningTaskIncidence((ObjectNode) body);
		if (planningTaskIncidence.id == null)
			planningTaskIncidence.id = UUID.randomUUID();
		//Sets the friendly id
		planningTaskIncidence.fid = this.generateFriendlyId();
		try {
			this.dao.findById(planningTaskIncidence.id);
			throw new ObjectAlreadyExistException(String.valueOf(planningTaskIncidence.id));
		} catch (ObjectNotFoundException ex) {
			// nothing to do
		}
		//update planning task and planning to incidence status
		this.updatePlanningTaskAndPlanningStatusForIncidence(planningTaskIncidence);
		this.save(planningTaskIncidence);
		return planningTaskIncidence;
	}

	private void updatePlanningTaskAndPlanningStatusForIncidence(PlanningTaskIncidence planningTaskIncidence) throws ObjectNotFoundException {
		PlanningTask planningTask = (PlanningTask) this.planningTaskService.findById(planningTaskIncidence.getPlanningTask().getId());
		planningTaskIncidence.setPlanningTask(planningTask);
		planningTask.setStatus(PlanningTask.STATUS_INCIDENCE);
		this.planningTaskService.update(planningTask);
		Planning planning = (Planning) this.planningService.findById(planningTask.getPlanning().getId());
		planning.setStatus(Planning.STATUS_INCIDENCE);
		this.planningService.update(planning);
	}
	public PlanningTaskIncidence update(JsonNode body) throws ObjectNotFoundException, BadRequestException {
	    PlanningTaskIncidence planningTaskIncidence = new PlanningTaskIncidence((ObjectNode) body);
	    if (planningTaskIncidence.id == null)
	        throw new ObjectNotFoundException(String.valueOf(planningTaskIncidence.id));
	    PlanningTaskIncidence current = (PlanningTaskIncidence)this.dao.findById(planningTaskIncidence.id);
	    current.byPlanningTaskIncidence(planningTaskIncidence);
	    return (PlanningTaskIncidence) this.update(current);
	}

	public UUID delete(UUID id) throws ObjectNotFoundException {
		PlanningTaskIncidence planningTaskIncidence = (PlanningTaskIncidence) this.findById(id);
		if (planningTaskIncidence != null) {
			UUID uuid = this.deleteById(id);
			this.evaluatePlanningTaskAndPlanningStatusForIncidence(planningTaskIncidence);
			return uuid;
		}
		throw new ObjectNotFoundException(PlanningTaskIncidence.class.getSimpleName(), String.valueOf(id));
	}

	private String generateFriendlyId() throws BadRequestException {
		//Generates the friendly id
		String fid;
		try {
			fid = FriendlyIdService.next(PlanningTaskIncidence.SEQ_PREFIX);
		} catch (Exception ex) {
			Logger.error("error", ex);
			throw new BadRequestException(ex.getMessage());
		}
		return fid;
	}

	public BaseModel[] findWithPlanningTaskId(UUID planningTaskId) throws ObjectNotFoundException {
		return this.dao.findWithPlanningTaskId(planningTaskId);
	}

	private void evaluatePlanningTaskAndPlanningStatusForIncidence(PlanningTaskIncidence planningTaskIncidence) throws ObjectNotFoundException {
		PlanningTask planningTask = (PlanningTask) this.planningTaskService.findById(planningTaskIncidence.getPlanningTask().getId());
		if (planningTask.getIncidences().size() == 0) {
			planningTask.setStatus(PlanningTask.STATUS_COMPLETE);
			this.planningTaskService.update(planningTask);
		}
		Planning planning = (Planning) this.planningService.findById(planningTask.getPlanning().getId());
		if (planning.getStatus() == Planning.STATUS_COMPLETED)
			return;
		boolean planningHasTasksWithIncidence = false;
		for (PlanningTask task : planning.getPlanningTasks()) {
			if (task.getStatus() == PlanningTask.STATUS_INCIDENCE) {
				planningHasTasksWithIncidence = true;
				break;
			}
		}
		if (!planningHasTasksWithIncidence) {
			planning.setStatus(Planning.STATUS_DONE);
			this.planningService.update(planning);
		} else {
			planning.setStatus(Planning.STATUS_INCIDENCE);
			this.planningService.update(planning);
		}
	}
}
