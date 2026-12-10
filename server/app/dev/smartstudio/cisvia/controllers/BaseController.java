package dev.smartstudio.cisvia.controllers;

import com.fasterxml.jackson.databind.JsonNode;
import dev.smartstudio.cisvia.exceptions.AppException;
import play.Logger;
import play.libs.Json;
import play.mvc.Controller;
import play.mvc.Http;
import play.mvc.Result;
import dev.smartstudio.cisvia.services.BaseService;

import java.util.UUID;

public abstract class BaseController extends Controller {
	abstract BaseService getService();

	public Result returnOk(JsonNode json) {
		return returnOk(json, null);
	}

	public Result returnOk(JsonNode json, String action) {
		boolean auditFailed = false;
		try {
			dev.smartstudio.cisvia.services.ActivityService.record(request(), json, action);
		} catch (Exception e) {
			Logger.error("Unable to persist activity log for completed operation", e);
            auditFailed = true;
		}
        Result result = json == null ? status(OK) : status(OK, json);
        return auditFailed ? result.withHeader("X-Cisvia-Warning", "ACTIVITY_LOG_UNAVAILABLE") : result;
	}

	public Result returnError(int code, Exception e) {
        return dev.smartstudio.cisvia.http.ApiErrors.response(e, code);
    }

	public Result find(UUID id) {
		try {
			return this.returnOk(Json.toJson(getService().findById(id)));
		} catch (AppException e) {
			Logger.debug("Request rejected: {}", e.getMessage());
			return this.returnError(Http.Status.NOT_FOUND, e);
		}
	}

	public Result findAll() {
		try {
			return this.returnOk(Json.toJson(getService().findAll()));
		} catch (Exception e) {
			Logger.debug("Request rejected: {}", e.getMessage());
			return this.returnError(Http.Status.NOT_FOUND, e);
		}
	}
}
