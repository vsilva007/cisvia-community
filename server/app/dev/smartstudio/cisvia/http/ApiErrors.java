package dev.smartstudio.cisvia.http;

import dev.smartstudio.cisvia.exceptions.AppException;
import play.Logger;
import play.libs.Json;
import play.mvc.Result;
import play.mvc.Results;
import java.sql.SQLException;
import java.util.UUID;

public final class ApiErrors {
    private ApiErrors() {}
    public static Result response(Throwable error, int fallbackStatus) {
        for (Throwable cause = error; cause != null; cause = cause.getCause()) {
            if (cause instanceof SQLException) {
                String state = ((SQLException) cause).getSQLState();
                if ("PDM01".equals(state)) return json(409,409,cause.getMessage().contains("DEMO_ASSIGNMENT_LIMIT") ? "DEMO_ASSIGNMENT_LIMIT" : "DEMO_LIMIT_REACHED");
                if ("PDM02".equals(state)) return json(403,403,"DEMO_READ_ONLY");
                if ("PDM03".equals(state)) return json(403,403,"DEMO_RELATION_READ_ONLY");
                if ("23503".equals(state)) return json(409, 409, "ENTITY_IN_USE");
                if ("23505".equals(state)) return json(409, 409, "ENTITY_ALREADY_EXISTS");
                if ("23502".equals(state) || "23514".equals(state)) return json(400, 400, "REQUEST_INVALID");
            }
        }
        if (error instanceof AppException) {
            AppException controlled = (AppException) error;
            String message = controlled.getMessage();
            if (message == null || message.contains("Exception") || message.contains("reference chain:") || message.contains("ERROR:")) message = "REQUEST_INVALID";
            return json(fallbackStatus < 500 ? fallbackStatus : 400, controlled.getApiError(), message);
        }
        String reference = UUID.randomUUID().toString();
        Logger.error("Unhandled API failure reference=" + reference, error);
        return Results.internalServerError(Json.newObject().put("code", 500).put("message", "SERVER_ERROR").put("reference", reference));
    }
    public static Result json(int status, int code, String message) {
        return Results.status(status, Json.newObject().put("code", code).put("message", message));
    }
}
