package dev.smartstudio.cisvia.security;

import akka.util.ByteString;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.typesafe.config.Config;
import dev.smartstudio.cisvia.http.ApiErrors;
import dev.smartstudio.cisvia.models.User;
import dev.smartstudio.cisvia.services.ActivityService;
import io.ebean.Ebean;
import io.ebean.Transaction;
import play.http.ActionCreator;
import play.http.HttpEntity;
import play.libs.Json;
import play.mvc.*;
import play.routing.Router;
import javax.inject.Inject;
import java.lang.reflect.Method;
import java.util.*;
import java.util.concurrent.*;

public class DemoActionCreator implements ActionCreator {
    public static final UUID USER_ID = UUID.fromString("de000000-0000-4000-8000-000000000002");
    private static final ThreadLocal<Boolean> DEMO = new ThreadLocal<>();
    private final Config config;
    @Inject public DemoActionCreator(Config config) { this.config=config; }
    public static boolean inDemoRequest() { return Boolean.TRUE.equals(DEMO.get()); }
    private static final Set<String> OPERATIONS = new HashSet<>(Arrays.asList("OrderController","ChargeOrderController","PlanningController","PlanningTaskController","PlanningTaskIncidenceController"));
    private static final Set<String> WRITES = new HashSet<>(Arrays.asList("create","update","delete","updateNotes","updateModality","updateExpiration","updateOptimal","updatePriority","updatePrices","detachOrder","lock","expires","updateStatus","updateStatusWithUser","updateUserOrDates","complete","updateStatusWithQuantityAndUser"));

    @Override public Action createAction(Http.Request request, Method method) {
        return new Action.Simple() {
            @Override public CompletionStage<Result> call(Http.Context context) {
                String controller = request.attrs().containsKey(Router.Attrs.HANDLER_DEF) ? request.attrs().get(Router.Attrs.HANDLER_DEF).controller() : method.getDeclaringClass().getName();
                controller = controller.substring(controller.lastIndexOf('.')+1);
                String name = method.getName();
                boolean unsafe = !Arrays.asList("GET", "HEAD", "OPTIONS").contains(request.method());
                if (unsafe && !"1".equals(request.getHeader("X-Cisvia-Request")))
                    return done(ApiErrors.json(403,403,"REQUEST_HEADER_REQUIRED"));
                boolean login = ("UserController".equals(controller) && "login".equals(name)) ||
                    ("DemoController".equals(controller) && Arrays.asList("configuration","login").contains(name));
                if (login || "Assets".equals(controller) || "ConfigurationController".equals(controller) || "OPTIONS".equals(request.method())) return delegate.call(context);
                UUID actor = ActivityService.actorId(request);
                boolean query = name.startsWith("find") || name.startsWith("get") ||
                    Arrays.asList("Assets","ConfigurationController","DashboardController","DemoController").contains(controller) ||
                    ("ActivityController".equals(controller) && "page".equals(name)) ||
                    ("GoogleMapsController".equals(controller) && "usage".equals(name)) ||
                    ("OrderController".equals(controller) && "evaluateProductQuantities".equals(name)) ||
                    ("UserController".equals(controller) && "refresh".equals(name));
                User user = actor == null ? null : Ebean.getServer("default").find(User.class, actor);
                if (user == null || !Boolean.TRUE.equals(user.active)) return done(ApiErrors.json(401,401,"AUTH_REQUIRED"));
                boolean demo = user != null && (USER_ID.equals(user.id) || (user.getRole()!=null && "DEMO".equals(user.getRole().getType())));
                if (!demo) {
                    if (!OperatorAccess.allows(user, controller, name, request)) return done(ApiErrors.json(403,403,"ACCESS_DENIED"));
                    return delegate.call(context);
                }
                if (!config.getBoolean("demo.enabled") && !("ActivityController".equals(controller) && "logout".equals(name)))
                    return done(ApiErrors.json(403,403,"DEMO_DISABLED"));
                if (!("ActivityController".equals(controller) && "logout".equals(name)) &&
                    !dev.smartstudio.cisvia.services.DemoTokenService.activeSession(context.session().get("cisviaDemoToken"), context.session().get("cisviaDemoVersion"))) {
                    context.session().clear();
                    return done(ApiErrors.json(401,401,"DEMO_TOKEN_INVALID"));
                }
                boolean auxiliary = ("ActivityController".equals(controller) && Arrays.asList("heartbeat","logout").contains(name)) ||
                    ("GoogleMapsController".equals(controller) && "reserve".equals(name));
                if (!query && !auxiliary && !(OPERATIONS.contains(controller) && WRITES.contains(name)))
                    return done(ApiErrors.json(403,403,"DEMO_READ_ONLY"));
                if (!Result.class.isAssignableFrom(method.getReturnType())) return done(ApiErrors.json(403,403,"DEMO_READ_ONLY"));
                try (Transaction transaction = Ebean.getServer("default").beginTransaction()) {
                    Ebean.getServer("default").createSqlQuery("SELECT pg_advisory_xact_lock(26092026), set_config('cisvia.demo','true',true)").findOne();
                    DEMO.set(true);
                    CompletableFuture<Result> future = delegate.call(context).toCompletableFuture();
                    if (!future.isDone()) throw new IllegalStateException("Demo endpoints must execute synchronously");
                    Result result = future.join();
                    if (result.status() < 400) transaction.commit();
                    return done(sanitize(result));
                } catch (Exception error) { return done(ApiErrors.response(error,500)); }
                finally { DEMO.remove(); }
            }
        };
    }
    private static CompletionStage<Result> done(Result result) { return CompletableFuture.completedFuture(result); }
    private static Result sanitize(Result result) {
        if (!(result.body() instanceof HttpEntity.Strict) || !result.contentType().orElse("").contains("json")) return result;
        JsonNode body = Json.parse(((HttpEntity.Strict) result.body()).data().utf8String());
        redact(body);
        return new Result(result.status(), result.headers(), new HttpEntity.Strict(ByteString.fromString(Json.stringify(body)),Optional.of("application/json")));
    }
    private static void redact(JsonNode value) {
        if (value.isObject()) ((ObjectNode)value).remove(Arrays.asList("password","access_token","refresh_token","token","secret"));
        if (value.isContainerNode()) value.elements().forEachRemaining(DemoActionCreator::redact);
    }
}
