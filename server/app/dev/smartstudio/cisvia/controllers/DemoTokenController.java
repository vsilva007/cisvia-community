package dev.smartstudio.cisvia.controllers;

import com.fasterxml.jackson.databind.node.ObjectNode;
import com.fasterxml.jackson.databind.node.ArrayNode;
import dev.smartstudio.cisvia.http.ApiErrors;
import dev.smartstudio.cisvia.models.User;
import dev.smartstudio.cisvia.security.DemoActionCreator;
import dev.smartstudio.cisvia.services.ActivityService;
import dev.smartstudio.cisvia.services.DemoTokenService;
import io.ebean.Ebean;
import io.ebean.SqlRow;
import play.libs.Json;
import play.mvc.*;
import javax.inject.Inject;
import java.util.UUID;

public class DemoTokenController extends Controller {
    private final DemoTokenService tokens;
    @Inject public DemoTokenController(DemoTokenService tokens) { this.tokens = tokens; }
    private UUID administrator() {
        UUID id = ActivityService.actorId(request());
        User user = id == null ? null : Ebean.getServer("default").find(User.class,id);
        if (user == null || !Boolean.TRUE.equals(user.active) || user.getRole() == null || DemoActionCreator.USER_ID.equals(id) || "DEMO".equals(user.getRole().getType())) return null;
        return user.getRole().getPermissions().stream().anyMatch(p -> "administrator".equals(p.getName())) ? id : null;
    }
    public Result list(int offset, int limit) {
        if (administrator() == null) return ApiErrors.json(403,403,"DEMO_TOKEN_ADMIN_REQUIRED");
        if (offset < 0 || limit < 1 || limit > 100) return ApiErrors.json(400,400,"REQUEST_INVALID");
        DemoTokenService.cleanExpired();
        ObjectNode result = Json.newObject();
        result.put("total",Ebean.getServer("default").createSqlQuery("SELECT count(*) AS total FROM cisvia_demo_token WHERE expires_at>:now").setParameter("now",System.currentTimeMillis()).findOne().getLong("total"));
        ArrayNode items = result.putArray("items");
        for (SqlRow row : Ebean.getServer("default").createSqlQuery("SELECT * FROM cisvia_demo_token WHERE expires_at>:now ORDER BY issued_at DESC,id LIMIT :limit OFFSET :offset")
            .setParameter("now",System.currentTimeMillis()).setParameter("limit",limit).setParameter("offset",offset).findList()) items.add(tokens.json(row));
        return ok(result).withHeader("Cache-Control","no-store");
    }
    @BodyParser.Of(BodyParser.Json.class)
    public Result create() { return save(null); }
    @BodyParser.Of(BodyParser.Json.class)
    public Result update(UUID id) { return save(id); }
    private Result save(UUID id) {
        UUID actor = administrator();
        if (actor == null) return ApiErrors.json(403,403,"DEMO_TOKEN_ADMIN_REQUIRED");
        try {
            ObjectNode result = tokens.save(id, actor, request().body().asJson());
            return result == null ? ApiErrors.json(404,404,"DEMO_TOKEN_NOT_FOUND") : ok(result).withHeader("Cache-Control","no-store");
        } catch (IllegalArgumentException e) { return ApiErrors.json(400,400,"DEMO_TOKEN_INVALID_DURATION"); }
    }
    public Result delete(UUID id) {
        if (administrator() == null) return ApiErrors.json(403,403,"DEMO_TOKEN_ADMIN_REQUIRED");
        Ebean.getServer("default").createSqlUpdate("DELETE FROM cisvia_demo_token WHERE id=:id").setParameter("id",id).execute();
        return ok(Json.newObject()).withHeader("Cache-Control","no-store");
    }
}
