package dev.smartstudio.cisvia.controllers;

import com.fasterxml.jackson.databind.JsonNode;
import dev.smartstudio.cisvia.exceptions.AppException;
import play.Logger;
import play.libs.Json;
import play.mvc.BodyParser;
import play.mvc.Http;
import play.mvc.Result;
import dev.smartstudio.cisvia.services.UserService;

import javax.inject.Inject;
import java.util.UUID;

public class UserController extends BaseController {
	private UserService appService = null;

	@Inject
	public UserController() {
		appService = (appService == null) ? getService() : appService;
	}

	@Override
	UserService getService() {
		return new UserService();
	}

	public Result findAllForBase(UUID baseId) {
		try {
			return this.returnOk(Json.toJson(getService().findWithBaseId(baseId)));
		} catch (Exception e) {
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

	@BodyParser.Of(BodyParser.Json.class)
	public Result login() {
		try {
			JsonNode body = request().body().asJson();
			dev.smartstudio.cisvia.adapters.UserAdapter user = appService.appLogin(body);
			session().clear();
			session("cisviaUser", user.getId().toString());
			session("cisviaSession", dev.smartstudio.cisvia.security.Sessions.open(user.getId()));
			return this.returnOk(Json.toJson(user));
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

	public Result findDrivers() {
		try {
			return this.returnOk(Json.toJson(getService().findDrivers()));
		} catch (Exception e) {
			Logger.debug("Request rejected: {}", e.getMessage());
			return this.returnError(Http.Status.NOT_FOUND, e);
		}
	}

	public Result refresh(UUID id) {
		try {
			return this.returnOk(Json.toJson(getService().refreshUserData(id)));
		} catch (AppException e) {
			Logger.debug("Request rejected: {}", e.getMessage());
			return this.returnError(Http.Status.NOT_ACCEPTABLE, e);
		}
	}
}
