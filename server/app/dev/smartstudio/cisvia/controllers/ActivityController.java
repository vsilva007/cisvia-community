package dev.smartstudio.cisvia.controllers;

import dev.smartstudio.cisvia.services.ActivityService;
import play.libs.Json;
import play.mvc.*;

public class ActivityController extends Controller {
    @BodyParser.Of(BodyParser.Json.class)
    public Result page() {
        if (!ActivityService.canRead(request())) return forbidden();
        try { return ok(ActivityService.page(request().body().asJson())); }
        catch (IllegalArgumentException e) { return badRequest(Json.newObject().put("error", e.getMessage())); }
    }

    public Result heartbeat() {
        try { ActivityService.heartbeat(request()); return noContent(); }
        catch (IllegalArgumentException e) { return unauthorized(); }
    }

    public Result logout() {
        ActivityService.logout(request());
        session().clear();
        return noContent();
    }
}
