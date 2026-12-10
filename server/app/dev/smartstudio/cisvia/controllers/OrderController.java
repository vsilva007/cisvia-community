package dev.smartstudio.cisvia.controllers;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.typesafe.config.Config;
import dev.smartstudio.cisvia.exceptions.AppException;
import dev.smartstudio.cisvia.models.ChargeOrder;
import dev.smartstudio.cisvia.models.Order;
import play.Logger;
import play.libs.Json;
import play.libs.ws.WSClient;
import play.mvc.BodyParser;
import play.mvc.Http;
import play.mvc.Result;
import dev.smartstudio.cisvia.services.OrderService;

import javax.inject.Inject;
import java.util.UUID;

public class OrderController extends BaseController {
	private OrderService appService = null;
	private WSClient ws;
	private Config config;

	@Inject
	public OrderController(WSClient ws, Config config) {
		this.ws = ws;
		this.config = config;
		appService = (appService == null) ? getService() : appService;
	}

	@Override
	OrderService getService() {
		return new OrderService();
	}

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

	public Result findAssignable(UUID userId) {
		try {
			return this.returnOk(Json.toJson(getService().findAssignable(userId)));
		} catch (AppException e) {
			Logger.debug("Request rejected: {}", e.getMessage());
			return this.returnError(Http.Status.NOT_FOUND, e);
		}
	}

	public Result findSchedulable(UUID userId) {
		try {
			return this.returnOk(Json.toJson(getService().findSchedulable(userId)));
		} catch (AppException e) {
			Logger.debug("Request rejected: {}", e.getMessage());
			return this.returnError(Http.Status.NOT_FOUND, e);
		}
	}

	@BodyParser.Of(BodyParser.Json.class)
	public Result evaluateProductQuantities(UUID orderId) {
		try {
			JsonNode body = request().body().asJson();
			ChargeOrder chargeOrder = new ChargeOrder((ObjectNode) body);
			Order order = getService().findById(orderId);
			return this.returnOk(Json.toJson(getService().evaluateProductQuantities(order, chargeOrder, false)));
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

	public Result findForDate(long timestamp) {
		try {
			return this.returnOk(Json.toJson(getService().findForDate(timestamp)));
		} catch (Exception e) {
			Logger.debug("Request rejected: {}", e.getMessage());
			return this.returnError(Http.Status.NOT_FOUND, e);
		}
	}
}
