package dev.smartstudio.cisvia.controllers;

import com.fasterxml.jackson.databind.JsonNode;
import dev.smartstudio.cisvia.exceptions.AppException;
import play.Logger;
import play.libs.Json;
import play.mvc.BodyParser;
import play.mvc.Http;
import play.mvc.Result;
import dev.smartstudio.cisvia.services.PlanningTaskService;

import javax.inject.Inject;
import java.util.UUID;

public class PlanningTaskController extends BaseController {
	private PlanningTaskService appService = null;

	@Inject
	public PlanningTaskController() {
		appService = (appService == null) ? getService() : appService;
	}

	@Override
	PlanningTaskService getService() {
		return new PlanningTaskService();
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

	@BodyParser.Of(BodyParser.Json.class)
	public Result update() {
		try {
			JsonNode body = request().body().asJson();
			return this.returnOk(Json.toJson(appService.update(body)));
		} catch (AppException e) {
			Logger.debug("Request rejected: {}", e.getMessage());
			return this.returnError(Http.Status.NOT_ACCEPTABLE, e);
		}
	}

	public Result delete(UUID id) {
		try {
			return this.returnOk(Json.toJson(appService.delete(id)));
		} catch (AppException e) {
			Logger.debug("Request rejected: {}", e.getMessage());
			return this.returnError(Http.Status.NOT_FOUND, e);
		}
	}

	public Result findWithPlanningId(UUID planningId) {
		try {
			return this.returnOk(Json.toJson(appService.findWithPlanningId(planningId)));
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
			return this.returnError(e.getApiError(), e);
		}
	}

	public Result updateStatusWithQuantityAndUser(UUID id, int status, double quantity, UUID userId) {
		try {
			return this.returnOk(Json.toJson(appService.updateStatusWithQuantityAndUser(id, status, quantity, userId)));
		} catch (AppException e) {
			Logger.debug("Request rejected: {}", e.getMessage());
			return this.returnError(e.getApiError(), e);
		}
	}
}
