package dev.smartstudio.cisvia.controllers;

import com.fasterxml.jackson.databind.JsonNode;
import dev.smartstudio.cisvia.exceptions.AppException;
import play.Logger;
import play.libs.Json;
import play.mvc.BodyParser;
import play.mvc.Http;
import play.mvc.Result;
import dev.smartstudio.cisvia.services.TraceService;

import javax.inject.Inject;

public class TraceController extends BaseController {
	private TraceService appService = null;

	@Inject
	public TraceController() {
		appService = (appService == null) ? getService() : appService;
	}

	@Override
	TraceService getService() {
		return new TraceService();
	}

	public Result findVeosatTop50() {
		try {
			return this.returnOk(Json.toJson(getService().findVeosatTop50()));
		} catch (AppException e) {
			Logger.debug("Request rejected: {}", e.getMessage());
			return this.returnError(Http.Status.NOT_FOUND, e);
		}
	}

	@BodyParser.Of(BodyParser.Json.class)
	public Result findFiltered() {
		try {
			JsonNode body = request().body().asJson();
			return this.returnOk(Json.toJson(getService().findFiltered(body)));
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
}
