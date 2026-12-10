package dev.smartstudio.cisvia.controllers;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import dev.smartstudio.cisvia.services.*;
import play.libs.Json;
import play.mvc.*;
import javax.inject.Inject;
import java.util.Arrays;

public class GoogleMapsController extends Controller {
    private final GoogleMapsService maps;
    @Inject public GoogleMapsController(GoogleMapsService maps) { this.maps = maps; }

    public Result usage() {
        if (!ActivityService.isActive(request())) return unauthorized(Json.newObject().put("error", "AUTH_REQUIRED"));
        return ok(maps.usage()).withHeader("Cache-Control", "no-store");
    }

    @BodyParser.Of(BodyParser.Json.class)
    public Result reserve() {
        if (!ActivityService.isActive(request())) return unauthorized(Json.newObject().put("error", "AUTH_REQUIRED"));
        if (!maps.enabled()) return status(503, Json.newObject().put("error", "MAP_NOT_CONFIGURED"));
        try {
            JsonNode body = request().body().asJson();
            if (body == null || !Arrays.asList("map", "geocode").contains(body.path("operation").asText()))
                return badRequest(Json.newObject().put("error", "MAP_INVALID_REQUEST"));
            boolean allowed = maps.reserve(maps.origin(request()));
            ObjectNode result = maps.usage().put("allowed", allowed);
            if (!allowed) return status(429, result.put("error", "MAP_QUOTA_EXCEEDED"))
                .withHeader("Retry-After", String.valueOf(maps.retryAfter())).withHeader("Cache-Control", "no-store");
            return ok(result.put("browserKey", maps.browserKey())).withHeader("Cache-Control", "no-store");
        } catch (IllegalArgumentException e) {
            return badRequest(Json.newObject().put("error", "MAP_INVALID_REQUEST"));
        }
    }
}
