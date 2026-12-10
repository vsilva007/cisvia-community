package dev.smartstudio.cisvia.services;

import dev.smartstudio.cisvia.daos.DashboardDAO;
import dev.smartstudio.cisvia.exceptions.ObjectNotFoundException;
import dev.smartstudio.cisvia.models.BaseModel;
import dev.smartstudio.cisvia.models.DateAggregate;
import dev.smartstudio.cisvia.models.StatusAggregate;
import java.util.Map;

public class DashboardService extends BaseService {
	public DashboardDAO dao;

	public DashboardService() {
		this.dao = new DashboardDAO();
	}

	public DashboardService(boolean onlyDao) {
		this.dao = new DashboardDAO();
	}

	@Override
	DashboardDAO getDAO() {
		return this.dao;
	}

	public DateAggregate[] createdOrdersByDay() {
		return this.getDAO().findOrdersCreatedByDay();
	}

	public DateAggregate[] completedOrdersByDay() {
		return this.getDAO().findOrdersCompletedByDay();
	}

	public DateAggregate[] createdChargeOrdersByDay() {
		return this.getDAO().findChargeOrdersCreatedByDay();
	}

	public DateAggregate[] completedChargeOrdersByDay() {
		return this.getDAO().findChargeOrdersCompletedByDay();
	}

	public DateAggregate[] createdPlannnigsByDay() {
		return this.getDAO().findPlanningsCreatedByDay();
	}

	public DateAggregate[] completedPlanningsByDay() {
		return this.getDAO().findPlanningsCompletedByDay();
	}

	public DateAggregate[] incidencePlanningsByDay() {
		return this.getDAO().findPlanningsIncidenceByDay();
	}

	public StatusAggregate[] orderByStatus() {
		return this.getDAO().findOrderByStatus();
	}

	public StatusAggregate[] chargeOrderByStatus() {
		return this.getDAO().findChargeOrderByStatus();
	}

	public StatusAggregate[] planningByStatus() {
		return this.getDAO().findPlanningByStatus();
	}

	public Map<String, Object> businessInsights() { return this.getDAO().findBusinessInsights(); }

	public Map<String, Object> technicalInsights() { return this.getDAO().findTechnicalInsights(); }
}
