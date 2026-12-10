package dev.smartstudio.cisvia.controllers;

import com.fasterxml.jackson.databind.JsonNode;
import dev.smartstudio.cisvia.exceptions.AppException;
import play.Logger;
import play.libs.Json;
import play.mvc.BodyParser;
import play.mvc.Http;
import play.mvc.Result;
import dev.smartstudio.cisvia.services.ChargeOrderService;

import javax.inject.Inject;
import java.util.UUID;

public class ChargeOrderController extends BaseController {
	private ChargeOrderService appService = null;

	@Inject
	public ChargeOrderController() {
		appService = (appService == null) ? getService() : appService;
	}

	@Override
	ChargeOrderService getService() {
		return new ChargeOrderService();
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
			dev.smartstudio.cisvia.models.ChargeOrder previous = appService.findById(UUID.fromString(body.path("id").asText()));
			String previousOrder = previous.getOrder() == null ? "" : previous.getOrder().getId().toString();
			String nextOrder = body.path("order").path("id").asText("");
			return this.returnOk(Json.toJson(appService.update(body)), previousOrder.equals(nextOrder) ? "UPDATE" : "ASSIGN");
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

	public Result findAssignable(UUID userId) {
		try {
			return this.returnOk(Json.toJson(getService().findAssignable(userId)));
		} catch (AppException e) {
			Logger.debug("Request rejected: {}", e.getMessage());
			return this.returnError(Http.Status.NOT_FOUND, e);
		}
	}

    public Result detachOrder(UUID id) {
        if (!dev.smartstudio.cisvia.services.ActivityService.isActive(request()))
            return unauthorized(Json.newObject().put("message", "AUTH_REQUIRED"));
        dev.smartstudio.cisvia.models.User actor = io.ebean.Ebean.getServer("default").find(dev.smartstudio.cisvia.models.User.class,
            dev.smartstudio.cisvia.services.ActivityService.actorId(request()));
        if (actor.getRole() == null || actor.getRole().getPermissions().stream().noneMatch(permission ->
            "administrator".equals(permission.getName()) || "charge-orders-edit".equals(permission.getName())))
            return forbidden(Json.newObject().put("message", "ACCESS_DENIED"));
        try { return returnOk(Json.toJson(appService.detachOrder(id)), "ASSIGN"); }
        catch (AppException error) { return returnError(Http.Status.CONFLICT, error); }
    }

	public Result updateNotes(UUID id, String value) {
		try {
			return this.returnOk(Json.toJson(getService().updateNotes(id, value)));
		} catch (AppException e) {
			Logger.debug("Request rejected: {}", e.getMessage());
			return this.returnError(Http.Status.NOT_ACCEPTABLE, e);
		}
	}

	public Result updateModality(UUID id, String value) {
		try {
			return this.returnOk(Json.toJson(getService().updateModality(id, value)));
		} catch (AppException e) {
			Logger.debug("Request rejected: {}", e.getMessage());
			return this.returnError(Http.Status.NOT_ACCEPTABLE, e);
		}
	}

	public Result updateExpiration(UUID id, Long value) {
		try {
			return this.returnOk(Json.toJson(getService().updateExpiration(id, value)));
		} catch (AppException e) {
			Logger.debug("Request rejected: {}", e.getMessage());
			return this.returnError(Http.Status.NOT_ACCEPTABLE, e);
		}
	}

	public Result updateOptimal(UUID id, Long value) {
		try {
			return this.returnOk(Json.toJson(getService().updateOptimal(id, value)));
		} catch (AppException e) {
			Logger.debug("Request rejected: {}", e.getMessage());
			return this.returnError(Http.Status.NOT_ACCEPTABLE, e);
		}
	}

	public Result updatePriority(UUID id, Integer value) {
		try {
			return this.returnOk(Json.toJson(getService().updatePriority(id, value)));
		} catch (AppException e) {
			Logger.debug("Request rejected: {}", e.getMessage());
			return this.returnError(Http.Status.NOT_ACCEPTABLE, e);
		}
	}

	@BodyParser.Of(BodyParser.Json.class)
	public Result updatePrices(UUID id) {
		try {
			JsonNode body = request().body().asJson();
			return this.returnOk(Json.toJson(getService().updatePrices(id, body)));
		} catch (AppException e) {
			Logger.debug("Request rejected: {}", e.getMessage());
			return this.returnError(Http.Status.NOT_ACCEPTABLE, e);
		}
	}

	@BodyParser.Of(BodyParser.Json.class)
	public Result lock() {
		try {
			JsonNode body = request().body().asJson();
			return this.returnOk(Json.toJson(appService.manageLock(body)));
		} catch (AppException e) {
			Logger.debug("Request rejected: {}", e.getMessage());
			return this.returnError(Http.Status.NOT_ACCEPTABLE, e);
		}
	}

	@BodyParser.Of(BodyParser.Json.class)
	public Result expires() {
		try {
			JsonNode body = request().body().asJson();
			return this.returnOk(Json.toJson(appService.expires(body)));
		} catch (AppException e) {
			Logger.debug("Request rejected: {}", e.getMessage());
			return this.returnError(Http.Status.NOT_ACCEPTABLE, e);
		}
	}

	public Result findWithOrderId(UUID id) {
		try {
			return this.returnOk(Json.toJson(getService().findWithOrderId(id)));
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
}
