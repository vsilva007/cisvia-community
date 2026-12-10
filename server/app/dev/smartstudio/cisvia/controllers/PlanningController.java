package dev.smartstudio.cisvia.controllers;

import com.fasterxml.jackson.databind.JsonNode;
import dev.smartstudio.cisvia.exceptions.AppException;
import play.Logger;
import play.libs.Json;
import play.mvc.BodyParser;
import play.mvc.Http;
import play.mvc.Result;
import dev.smartstudio.cisvia.services.PlanningService;

import javax.inject.Inject;
import java.util.UUID;

public class PlanningController extends BaseController {
	private PlanningService appService = null;

	@Inject
	public PlanningController() {
		appService = (appService == null) ? getService() : appService;
	}

	@Override
	PlanningService getService() {
		return new PlanningService();
	}
	//    public Result findNoHistorified() {
	//        try {
	//            return this.returnOk(Json.toJson(getService().findNoHistorified()));
	//        } catch (Exception e) {
	//            Logger.debug("Request rejected: {}", e.getMessage());
	//            return this.returnError(Http.Status.NOT_FOUND, e);
	//        }
	//    }

	@BodyParser.Of(BodyParser.Json.class)
	public Result findAllForUser() {
		try {
			JsonNode body = request().body().asJson();
			return this.returnOk(Json.toJson(getService().findAll(body)));
		} catch (AppException e) {
			Logger.debug("Request rejected: {}", e.getMessage());
			return this.returnError(Http.Status.NOT_FOUND, e);
		}
	}

	public Result findPriorizableForDriverAndDate(UUID driverId, long date) {
		try {
			return this.returnOk(Json.toJson(getService().findPriorizableForDriverAndDate(driverId, date)));
		} catch (AppException e) {
			Logger.debug("Request rejected: {}", e.getMessage());
			return this.returnError(Http.Status.NOT_FOUND, e);
		}
	}

	public Result findPriorizableForGroupAndDate(String groupName, long date) {
		try {
			return this.returnOk(Json.toJson(getService().findPriorizableForGroupAndDate(groupName, date)));
		} catch (AppException e) {
			Logger.debug("Request rejected: {}", e.getMessage());
			return this.returnError(Http.Status.NOT_FOUND, e);
		}
	}

	@BodyParser.Of(BodyParser.Json.class)
	public Result findHistorifiedForUser() {
		try {
			JsonNode body = request().body().asJson();
			return this.returnOk(Json.toJson(getService().findHistorified(body)));
		} catch (Exception e) {
			Logger.debug("Request rejected: {}", e.getMessage());
			return this.returnError(Http.Status.NOT_FOUND, e);
		}
	}

	public Result findQuantitiesForPlanning(UUID id) {
		try {
			return this.returnOk(Json.toJson(getService().findQuantitiesForPlanning(id)));
		} catch (AppException e) {
			Logger.debug("Request rejected: {}", e.getMessage());
			return this.returnError(Http.Status.NOT_FOUND, e);
		}
	}

	@BodyParser.Of(BodyParser.Json.class)
	public Result create() {
		try {
			JsonNode body = request().body().asJson();
			return this.returnOk(Json.toJson(appService.create(body)));
		} catch (AppException e) {
			Logger.debug("Request rejected: {}", e.getMessage());
			return this.returnError(Http.Status.NOT_ACCEPTABLE, e);
		}
	}
	//    @BodyParser.Of(BodyParser.Json.class)
	//    public Result update() {
	//        try {
	//            JsonNode body = request().body().asJson();
	//            return this.returnOk(Json.toJson(appService.update(body)));
	//        } catch (AppException e) {
	//            Logger.debug("Request rejected: {}", e.getMessage());
	//            return this.returnError(Http.Status.NOT_ACCEPTABLE, e);
	//        }
	//    }

	public Result delete(UUID id) {
		try {
			return this.returnOk(Json.toJson(appService.delete(id)));
		} catch (AppException e) {
			Logger.debug("Request rejected: {}", e.getMessage());
			return this.returnError(Http.Status.NOT_FOUND, e);
		}
	}

	public Result updateStatus(UUID id, int status) {
		try {
			return this.returnOk(Json.toJson(appService.updateStatus(id, status)));
		} catch (AppException e) {
			Logger.debug("Request rejected: {}", e.getMessage());
			return this.returnError(Http.Status.NOT_FOUND, e);
		}
	}

	public Result updateStatusWithUser(UUID id, Integer status, UUID userId) {
		try {
			return this.returnOk(Json.toJson(appService.updateStatusWithUser(id, status, userId)));
		} catch (AppException e) {
			Logger.debug("Request rejected: {}", e.getMessage());
			return this.returnError(e.getApiError(), e);
		}
	}
	//    public Result findById(UUID id) {
	//        try {
	//            Planning planning = (Planning) getService().findById(id);
	//            List planningTaskList = new ArrayList(planning.getPlanningTasks());
	//            planningTaskList.sort(Comparator.comparing(PlanningTask::getCreated));
	//            planning.setPlanningTasks(new HashSet<>(planningTaskList));
	//            return this.returnOk(Json.toJson(planning));
	//        } catch (AppException e) {
	//            Logger.debug("Request rejected: {}", e.getMessage());
	//            return this.returnError(Http.Status.NOT_FOUND, e);
	//        }
	//    }

	public Result findPlanningToApproveForUser(UUID userId) {
		try {
			return this.returnOk(Json.toJson(getService().findPlanningToApproveForUser(userId)));
		} catch (Exception e) {
			Logger.debug("Request rejected: {}", e.getMessage());
			return this.returnError(Http.Status.NO_CONTENT, e);
		}
	}

	public Result findPlanningToExecuteForUser(UUID userId) {
		try {
			return this.returnOk(Json.toJson(getService().findPlanningToExecuteForUser(userId)));
		} catch (Exception e) {
			Logger.debug("Request rejected: {}", e.getMessage());
			return this.returnError(Http.Status.NO_CONTENT, e);
		}
	}

	@BodyParser.Of(BodyParser.Json.class)
	public Result updateUserOrDates() {
		try {
			JsonNode body = request().body().asJson();
			dev.smartstudio.cisvia.models.Planning prior = (dev.smartstudio.cisvia.models.Planning) appService.findById(UUID.fromString(body.path("id").asText()));
			String previousUser = prior.getUser() == null ? "" : prior.getUser().getId().toString();
			String nextUser = body.path("user").path("id").asText("");
			return this.returnOk(Json.toJson(appService.updateUserOrDates(body)), previousUser.equals(nextUser) ? "UPDATE" : "ASSIGN");
		} catch (AppException e) {
			Logger.debug("Request rejected: {}", e.getMessage());
			return this.returnError(Http.Status.NOT_ACCEPTABLE, e);
		}
	}

	public Result complete(UUID id) {
		try {
			JsonNode body = request().body().asJson();
			return this.returnOk(Json.toJson(appService.complete(id, body)));
		} catch (AppException e) {
			Logger.debug("Request rejected: {}", e.getMessage());
			return this.returnError(Http.Status.NOT_FOUND, e);
		}
	}

	@BodyParser.Of(BodyParser.Empty.class)
	public Result dehistorizes(UUID id) {
		try {
			return this.returnOk(Json.toJson(getService().dehistorizes(id)));
		} catch (Exception e) {
			Logger.debug("Request rejected: {}", e.getMessage());
			return this.returnError(Http.Status.NOT_FOUND, e);
		}
	}

	@BodyParser.Of(BodyParser.Json.class)
	public Result updatePriority() {
		try {
			JsonNode body = request().body().asJson();
			return this.returnOk(Json.toJson(getService().updatePriority(body)));
		} catch (Exception e) {
			Logger.debug("Request rejected: {}", e.getMessage());
			return this.returnError(Http.Status.NOT_FOUND, e);
		}
	}

	public Result historify(long date) {
		try {
			JsonNode body = request().body().asJson();
			return this.returnOk(Json.toJson(getService().forceHistorification(date)));
		} catch (Exception e) {
			Logger.debug("Request rejected: {}", e.getMessage());
			return this.returnError(Http.Status.NOT_FOUND, e);
		}
	}
}
