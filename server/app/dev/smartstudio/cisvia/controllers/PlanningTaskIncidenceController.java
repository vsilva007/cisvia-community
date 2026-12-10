package dev.smartstudio.cisvia.controllers;

import com.fasterxml.jackson.databind.JsonNode;
import dev.smartstudio.cisvia.exceptions.AppException;
import play.Logger;
import play.libs.Json;
import play.mvc.BodyParser;
import play.mvc.Http;
import play.mvc.Result;
import dev.smartstudio.cisvia.services.PlanningTaskIncidenceService;

import javax.inject.Inject;
import java.util.UUID;

public class PlanningTaskIncidenceController extends BaseController {
	private PlanningTaskIncidenceService appService = null;

	@Inject
	public PlanningTaskIncidenceController() {
		appService = (appService == null) ? getService() : appService;
	}

	@Override
	PlanningTaskIncidenceService getService() {
		return new PlanningTaskIncidenceService();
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

	public Result findWithPlanningTaskId(UUID planningTaskId) {
		try {
			return this.returnOk(Json.toJson(appService.findWithPlanningTaskId(planningTaskId)));
		} catch (AppException e) {
			Logger.debug("Request rejected: {}", e.getMessage());
			return this.returnError(Http.Status.NOT_FOUND, e);
		}
	}
}
