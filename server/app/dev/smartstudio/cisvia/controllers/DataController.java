package dev.smartstudio.cisvia.controllers;

import com.fasterxml.jackson.databind.JsonNode;
import dev.smartstudio.cisvia.exceptions.AppException;
import play.Logger;
import play.libs.Json;
import play.mvc.BodyParser;
import play.mvc.Http;
import play.mvc.Result;
import dev.smartstudio.cisvia.services.DataService;

import javax.inject.Inject;

public class DataController extends BaseController {
	private DataService appService = null;

	@Inject
	public DataController() {
		appService = (appService == null) ? getService() : appService;
	}

	@Override
	DataService getService() {
		return new DataService();
	}

	public Result findAllGroupByMatricula() {
		try {
			return this.returnOk(Json.toJson(getService().findAllGroupByMatricula()));
		} catch (AppException e) {
			Logger.debug("Request rejected: {}", e.getMessage());
			return this.returnError(Http.Status.NOT_FOUND, e);
		}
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
	public Result findFilteredVeosat() {
		try {
			JsonNode body = request().body().asJson();
			return this.returnOk(Json.toJson(getService().findFilteredVeosat(body)));
		} catch (AppException e) {
			Logger.debug("Request rejected: {}", e.getMessage());
			return this.returnError(Http.Status.NOT_FOUND, e);
		}
	}

	public Result findSummaryByDate(Long date) {
		try {
			return this.returnOk(Json.toJson(getService().findSummaryByDate(date)));
		} catch (AppException e) {
			Logger.debug("Request rejected: {}", e.getMessage());
			return this.returnError(Http.Status.NOT_FOUND, e);
		}
	}

	public Result findSummaryGroupByDate() {
		try {
			return this.returnOk(Json.toJson(getService().findSummaryGroupByDate()));
		} catch (Exception e) {
			Logger.debug("Request rejected: {}", e.getMessage());
			return this.returnError(Http.Status.NOT_FOUND, e);
		}
	}

	public Result updateReviewStatus(java.util.UUID id, Integer status) {
		try {
			return this.returnOk(Json.toJson(appService.updateReviewStatus(id, status)));
		} catch (AppException e) {
			Logger.debug("Request rejected: {}", e.getMessage());
			return this.returnError(Http.Status.NOT_FOUND, e);
		}
	}
}
