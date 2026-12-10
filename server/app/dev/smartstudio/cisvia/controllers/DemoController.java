package dev.smartstudio.cisvia.controllers;

import com.typesafe.config.Config;
import com.fasterxml.jackson.databind.node.ObjectNode;
import dev.smartstudio.cisvia.adapters.UserAdapter;
import dev.smartstudio.cisvia.models.User;
import dev.smartstudio.cisvia.security.DemoActionCreator;
import dev.smartstudio.cisvia.services.ActivityService;
import io.ebean.Ebean;
import io.ebean.SqlRow;
import play.libs.Json;
import play.mvc.*;
import javax.inject.Inject;
import java.util.UUID;

public class DemoController extends Controller {
    private final Config config;
    private final dev.smartstudio.cisvia.services.DemoTokenService tokens;
    @Inject public DemoController(Config config, dev.smartstudio.cisvia.services.DemoTokenService tokens) { this.config=config; this.tokens=tokens; }
    public Result configuration() { return ok(Json.newObject().put("enabled",config.getBoolean("demo.enabled"))).withHeader("Cache-Control","no-store"); }
    public Result login() {
        if (!config.getBoolean("demo.enabled")) return forbidden(Json.newObject().put("message","DEMO_DISABLED"));
        com.fasterxml.jackson.databind.JsonNode body = request().body().asJson();
        SqlRow grant = tokens.verify(body == null ? null : body.path("token").asText(null));
        if (grant == null) return dev.smartstudio.cisvia.http.ApiErrors.json(401,401,"DEMO_TOKEN_INVALID");
        User user = Ebean.getServer("default").find(User.class,DemoActionCreator.USER_ID);
        if (user == null || !Boolean.TRUE.equals(user.active)) return forbidden(Json.newObject().put("message","DEMO_DISABLED"));
        Ebean.getServer("default").createSqlUpdate("UPDATE cisvia_user SET last_login=:now, login_count=coalesce(login_count,0)+1 WHERE id=:id")
            .setParameter("now",System.currentTimeMillis()).setParameter("id",user.id).execute();
        session().clear();
        session("cisviaUser",user.id.toString());
        session("cisviaSession", dev.smartstudio.cisvia.security.Sessions.open(user.id));
        session("cisviaDemoToken",grant.getUUID("id").toString());
        session("cisviaDemoVersion",grant.getUUID("version").toString());
        return ok(Json.toJson(new UserAdapter(user,0,0))).withHeader("Cache-Control","no-store");
    }
    public Result usage() {
        if (!DemoActionCreator.inDemoRequest()) return forbidden();
        ObjectNode result = Json.newObject().put("limit",5);
        for (String entity : new String[]{"order","charge_order","planning","planning_task","planning_task_incidence"}) {
            com.fasterxml.jackson.databind.node.ArrayNode ids=result.putArray(entity);
            for (SqlRow row : Ebean.getServer("default").createSqlQuery("SELECT entity_id FROM cisvia_demo_record WHERE entity_table=:table").setParameter("table","cisvia_"+entity).findList()) ids.add(row.getUUID("entity_id").toString());
        }
        int assignments=Ebean.getServer("default").createSqlQuery("SELECT count(*) AS total FROM cisvia_demo_record d WHERE (d.entity_table='cisvia_charge_order' AND EXISTS (SELECT 1 FROM cisvia_charge_order c WHERE c.id=d.entity_id AND c.order_id IS NOT NULL)) OR (d.entity_table='cisvia_planning' AND EXISTS (SELECT 1 FROM cisvia_planning p WHERE p.id=d.entity_id))").findOne().getInteger("total");
        result.put("assignments",assignments);
        return ok(result).withHeader("Cache-Control","no-store");
    }
}
