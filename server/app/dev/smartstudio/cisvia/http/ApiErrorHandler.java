package dev.smartstudio.cisvia.http;

import play.http.HttpErrorHandler;
import play.mvc.Http;
import play.mvc.Result;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.CompletionStage;

public class ApiErrorHandler implements HttpErrorHandler {
    @Override public CompletionStage<Result> onClientError(Http.RequestHeader request, int status, String message) {
        String key = status == 401 ? "AUTH_REQUIRED" : status == 403 ? "ACCESS_DENIED" : status == 404 ? "RESOURCE_NOT_FOUND" : "REQUEST_INVALID";
        return CompletableFuture.completedFuture(ApiErrors.json(status, status, key));
    }
    @Override public CompletionStage<Result> onServerError(Http.RequestHeader request, Throwable exception) {
        return CompletableFuture.completedFuture(ApiErrors.response(exception, 500));
    }
}
