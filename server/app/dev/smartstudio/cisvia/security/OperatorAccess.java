package dev.smartstudio.cisvia.security;

import com.fasterxml.jackson.databind.JsonNode;
import dev.smartstudio.cisvia.models.*;
import io.ebean.Ebean;
import play.mvc.Http;
import java.util.*;

final class OperatorAccess {
    private OperatorAccess() {}

    static boolean allows(User actor, String controller, String action, Http.Request request) {
        if (actor.getRole() == null || actor.getRole().getPermissions() == null) return false;
        Set<String> permissions = new HashSet<>();
        for (Permission p : actor.getRole().getPermissions()) permissions.add(p.getName());
        if (permissions.contains("administrator")) return true;
        String[] path = request.path().split("/");
        if ("ActivityController".equals(controller))
            return "heartbeat".equals(action) || "logout".equals(action) || ("page".equals(action) && permissions.contains("trace"));
        if ("UserController".equals(controller) && "refresh".equals(action))
            return actor.id.toString().equals(path[path.length - 1]);
        if (permissions.contains("driver")) return driverAccess(actor.id, controller, action, path, request);
        // Office roles operate within the single distributor served by this instance.
        String scope;
        switch (controller) {
            case "OrderController": scope = "orders"; break;
            case "ChargeOrderController": scope = "charge-orders"; break;
            case "PlanningController": scope = "plannings"; break;
            case "PlanningTaskController": scope = "planning-tasks"; break;
            case "PlanningTaskIncidenceController": scope = "planning-task-incidences"; break;
            case "ClientController": scope = "clients"; break;
            case "LocationController": scope = "locations"; break;
            case "ProductController": scope = "products"; break;
            case "ProviderController": scope = "providers"; break;
            case "CaeController": scope = "caes"; break;
            case "TerminalController": scope = "terminals"; break;
            case "BasesController": scope = "bases"; break;
            case "GoogleMapsController": return permissions.contains("map") && ("usage".equals(action) || "reserve".equals(action));
            case "UserController": return ("findDrivers".equals(action) && permissions.contains("scheduler")) ||
                (action.startsWith("find") && permissions.contains("users-view"));
            case "RoleController": return action.startsWith("find") && permissions.contains("roles-view");
            case "TraceController": return "findFiltered".equals(action) && permissions.contains("trace");
            case "DashboardController": return !"technicalInsights".equals(action) && permissions.contains("home");
            default: return false;
        }
        if (action.startsWith("find") || action.equals("validCif") || action.equals("evaluateProductQuantities"))
            return permissions.contains(scope + "-view") || permissions.contains(scope + "-home");
        String operation;
        switch (action) {
            case "create": operation = "add"; break;
            case "delete": operation = "delete"; break;
            case "complete": operation = "complete"; break;
            case "lock": operation = "locks"; break;
            case "expires": operation = "expires"; break;
            default:
                if (!action.startsWith("update") && !action.equals("detachOrder") && !action.equals("dehistorizes") && !action.equals("historify")) return false;
                operation = "edit";
        }
        return permissions.contains(scope + "-" + operation);
    }

    private static boolean driverAccess(UUID actor, String controller, String action, String[] path, Http.Request request) {
        try {
            if ("PlanningController".equals(controller)) {
                if ("findPlanningToApproveForUser".equals(action) || "findPlanningToExecuteForUser".equals(action))
                    return actor.toString().equals(path[path.length - 1]);
                if ("updateStatusWithUser".equals(action) && actor.toString().equals(path[path.length - 1]))
                    return "6".equals(path[3]) && Ebean.getServer("default").find(Planning.class).where()
                        .idEq(UUID.fromString(path[2])).eq("user.id", actor).eq("historified", false)
                        .in("status", Planning.STATUS_SENT, Planning.STATUS_ACCEPTED).findCount() == 1;
            }
            if ("PlanningTaskController".equals(controller) && "updateStatusWithQuantityAndUser".equals(action))
                return actor.toString().equals(path[path.length - 1]) && ("1".equals(path[3]) || "2".equals(path[3]))
                    && Double.isFinite(Double.parseDouble(path[4])) && Double.parseDouble(path[4]) >= 0
                    && Ebean.getServer("default").find(PlanningTask.class).where().idEq(UUID.fromString(path[2]))
                        .eq("planning.user.id", actor).eq("planning.historified", false)
                        .in("planning.status", Planning.STATUS_ACCEPTED, Planning.STATUS_PROGRESS, Planning.STATUS_INCIDENCE).findCount() == 1;
            if ("PlanningTaskIncidenceController".equals(controller) && "create".equals(action)) {
                JsonNode body = request.body().asJson();
                return body != null && owns(PlanningTask.class, "id", body.path("planningTask").path("id").asText(), "planning.user.id", actor);
            }
            if ("ChargeOrderController".equals(controller) && "findWithOrderId".equals(action))
                return owns(Planning.class, "order.id", path[path.length - 1], "user.id", actor);
            return false;
        } catch (IllegalArgumentException e) {
            return false;
        }
    }

    private static <T> boolean owns(Class<T> type, String idProperty, String id, String ownerProperty, UUID actor) {
        return Ebean.getServer("default").find(type).where().eq(idProperty, UUID.fromString(id)).eq(ownerProperty, actor).findCount() != 0;
    }
}
