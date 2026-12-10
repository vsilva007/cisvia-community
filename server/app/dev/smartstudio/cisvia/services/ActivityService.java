package dev.smartstudio.cisvia.services;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.fasterxml.jackson.databind.node.ArrayNode;
import java.util.regex.Pattern;
import java.util.regex.Matcher;
import dev.smartstudio.cisvia.models.User;
import dev.smartstudio.cisvia.security.Sessions;
import io.ebean.Ebean;
import io.ebean.SqlQuery;
import io.ebean.SqlRow;
import play.libs.Json;
import play.mvc.Http;
import play.routing.Router;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.*;

public class ActivityService {
    public static UUID actorId(Http.Request request) {
        try {
            return Sessions.owner(Http.Context.current().session().get("cisviaSession"));
        } catch (IllegalArgumentException e) { return null; }
    }

    public static boolean isActive(Http.Request request) {
        UUID id = actorId(request);
        User user = id == null ? null : Ebean.getServer("default").find(User.class, id);
        return user != null && Boolean.TRUE.equals(user.active);
    }

    public static boolean canRead(Http.Request request) {
        UUID id = actorId(request);
        if (id == null) return false;
        User user = Ebean.getServer("default").find(User.class, id);
        return user != null && user.active && user.getRole() != null && user.getRole().getPermissions().stream()
            .anyMatch(p -> "administrator".equals(p.getName()) || "trace".equals(p.getName()));
    }

    public static void record(Http.Request request, JsonNode response, String override) {
        if (!request.attrs().containsKey(Router.Attrs.HANDLER_DEF)) return;
        String method = request.attrs().get(Router.Attrs.HANDLER_DEF).method();
        String entity = request.attrs().get(Router.Attrs.HANDLER_DEF).controller();
        entity = entity.substring(entity.lastIndexOf('.') + 1).replace("Controller", "");
        String action = override != null ? override : actionFor(method);
        if (action == null || "Trace".equals(entity) || "Dashboard".equals(entity)) return;
        if ("API".equals(entity)) entity = method.replaceFirst("^(create|update|delete)", "");
        if (override != null) action = override;
        UUID userId = actorId(request);
        User user = userId == null ? null : Ebean.getServer("default").find(User.class, userId);
        Map<String, ObjectNode> entities = new LinkedHashMap<>();
        collect(response, entity, entities, 0);
        collect(request.body().asJson(), entity, entities, 0);
        for (String segment : request.path().split("/")) {
            try { addEntity(entity, UUID.fromString(segment).toString(), "", entities); } catch (IllegalArgumentException ignored) { }
        }
        String summary = entities.values().stream().map(e -> e.path("type").asText() + ": " + e.path("label").asText() + " [" + e.path("id").asText() + "]").collect(java.util.stream.Collectors.joining("\n"));
        if (summary.isEmpty()) summary = entity + " / " + method;
        Ebean.getServer("default").createSqlUpdate("INSERT INTO cisvia_activity_log (id, occurred_at, user_id, user_name, display_name, action, entities, entity_type, entity_details) VALUES (:id, :at, :user, :name, :display, :action, :entities, :type, :details)")
            .setParameter("id", UUID.randomUUID()).setParameter("at", System.currentTimeMillis())
            .setParameter("user", userId).setParameter("name", user == null ? "UNATTRIBUTED" : user.getLogin())
            .setParameter("display", displayName(user)).setParameter("action", action).setParameter("entities", summary)
            .setParameter("type", entity).setParameter("details", Json.stringify(Json.toJson(entities.values()))).execute();
    }

    public static String actionFor(String method) {
        if (method.matches("create([A-Z].*)?")) return "CREATE";
        if (method.matches("delete([A-Z].*)?")) return "DELETE";
        if (method.matches("update([A-Z].*)?")) return "UPDATE";
        if (Arrays.asList("complete", "lock", "expires", "dehistorizes", "historify").contains(method)) return method.toUpperCase(Locale.ROOT);
        return null;
    }

    public static String displayName(User user) {
        if (user == null) return "UNATTRIBUTED";
        String name = ((user.getName() == null ? "" : user.getName()) + " " + (user.getSurname() == null ? "" : user.getSurname())).trim();
        return name.isEmpty() ? "UNATTRIBUTED" : name;
    }

    private static String canonical(String type) {
        Map<String, String> names = new HashMap<>();
        for (String name : Arrays.asList("Order", "ChargeOrder", "Planning", "User", "Client", "Location", "Provider", "Terminal", "Cae", "Product", "Role", "Bases", "PlanningTask", "PlanningTaskIncidence"))
            names.put(name.toLowerCase(Locale.ROOT), name);
        names.put("planningtasks", "PlanningTask"); names.put("incidences", "PlanningTaskIncidence");
        return names.getOrDefault(type.toLowerCase(Locale.ROOT), type);
    }

    private static String route(String type, String id) {
        Map<String, String> routes = new HashMap<>();
        String[][] entries = {{"Order","orders"},{"ChargeOrder","chargeOrders"},{"Planning","plannings"},{"User","users"},{"Client","clients"},{"Location","locations"},{"Provider","providers"},{"Terminal","terminals"},{"Cae","caes"},{"Product","products"},{"Role","roles"},{"Bases","bases"}};
        for (String[] entry : entries) routes.put(entry[0], entry[1]);
        return routes.containsKey(type) && !"00000000-0000-0000-0000-000000000000".equals(id) ? "/" + routes.get(type) + "/" + id + "/view" : "";
    }

    private static void addEntity(String type, String id, String label, Map<String, ObjectNode> result) {
        try { UUID.fromString(id); } catch (IllegalArgumentException e) { return; }
        type = canonical(type);
        String key = type + ":" + id;
        if (result.containsKey(key) && label.isEmpty()) return;
        ObjectNode value = Json.newObject().put("type", type).put("id", id).put("label", label.isEmpty() ? id : label);
        value.put("route", route(type, id));
        result.put(key, value);
    }

    private static void collect(JsonNode node, String type, Map<String, ObjectNode> result, int depth) {
        if (node == null || depth > 8) return;
        if (node.isArray()) { node.forEach(child -> collect(child, type, result, depth + 1)); return; }
        if (node.isTextual()) { addEntity(type, node.asText(), "", result); return; }
        if (!node.isObject()) return;
        String kind = node.has("client") && node.has("products") ? "OrderClient" : node.has("product") && node.has("quantity") ? "OrderProduct" : type;
        if (node.hasNonNull("id")) {
            String name = (node.path("name").asText("") + " " + node.path("surname").asText("")).trim();
            String label = name.isEmpty() ? node.path("fid").asText("") : name;
            addEntity(kind, node.path("id").asText(), label.trim(), result);
            String planningId = node.path("planningId").asText(node.path("planningTask").path("planningId").asText(""));
            if (!planningId.isEmpty()) addEntity("Planning", planningId, "", result);
        }
        node.fields().forEachRemaining(field -> {
            if (field.getValue().isContainerNode() && !Arrays.asList("role", "permissions", "basesList").contains(field.getKey()))
                collect(field.getValue(), field.getKey(), result, depth + 1);
        });
    }

    private static JsonNode entityDetails(SqlRow row) {
        JsonNode details = Json.parse(row.getString("entity_details"));
        if (details.size() > 0) return details;
        Map<String, ObjectNode> legacy = new LinkedHashMap<>();
        Pattern pattern = Pattern.compile("(?m)^([A-Za-z]+):\\s*(.*?)\\s*\\[?([0-9a-fA-F-]{36})\\]?$");
        Matcher matcher = pattern.matcher(row.getString("entities"));
        while (matcher.find()) addEntity(matcher.group(1), matcher.group(3), matcher.group(2).trim(), legacy);
        return Json.toJson(legacy.values());
    }

    public static ObjectNode page(JsonNode body) {
        ZoneId zone = ZoneId.of("Europe/Madrid");
        LocalDate date = LocalDate.now(zone);
        long today = date.atStartOfDay(zone).toInstant().toEpochMilli();
        long start = body.path("start").asLong(today);
        long end = body.path("end").asLong(date.plusDays(1).atStartOfDay(zone).toInstant().toEpochMilli());
        int limit = Math.max(1, Math.min(100, body.path("limit").asInt(25)));
        if (end <= start || start < 0) throw new IllegalArgumentException("Invalid date range");
        String sql = "SELECT * FROM cisvia_activity_log WHERE entity_type <> 'Dashboard' AND occurred_at >= :start AND occurred_at < :end";
        boolean cursor = body.hasNonNull("beforeId") && body.hasNonNull("beforeTime");
        if (cursor) sql += " AND (occurred_at, id) < (:beforeTime, :beforeId)";
        String search = body.path("search").asText("").trim();
        if (!search.isEmpty()) sql += " AND (display_name ILIKE :search OR action ILIKE :search OR entities ILIKE :search)";
        SqlQuery query = Ebean.getServer("default").createSqlQuery(sql + " ORDER BY occurred_at DESC, id DESC LIMIT :limit")
            .setParameter("start", start).setParameter("end", end).setParameter("limit", limit + 1);
        if (cursor) query.setParameter("beforeTime", body.get("beforeTime").asLong()).setParameter("beforeId", UUID.fromString(body.get("beforeId").asText()));
        if (!search.isEmpty()) query.setParameter("search", "%" + search.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_") + "%");
        List<SqlRow> rows = query.findList();
        boolean hasMore = rows.size() > limit;
        if (hasMore) rows.remove(rows.size() - 1);
        ObjectNode result = Json.newObject();
        ArrayNode items = result.putArray("items");
        for (SqlRow row : rows) {
            ObjectNode item = (ObjectNode) Json.toJson(row);
            item.set("entityDetails", entityDetails(row));
            item.remove("user_name");
            item.remove("entity_details");
            items.add(item);
        }
        resolveEntityNames(items);
        result.put("hasMore", hasMore);
        return result;
    }

    private static void resolveEntityNames(ArrayNode items) {
        Map<String, Map<UUID, List<ObjectNode>>> references = new HashMap<>();
        for (JsonNode item : items) for (JsonNode entity : item.path("entityDetails")) {
            try {
                UUID id = UUID.fromString(entity.path("id").asText());
                references.computeIfAbsent(entity.path("type").asText(), key -> new HashMap<>())
                    .computeIfAbsent(id, key -> new ArrayList<>()).add((ObjectNode) entity);
            } catch (IllegalArgumentException ignored) { }
        }
        String[][] types = {{"Order","order","fid"},{"ChargeOrder","charge_order","fid"},{"Planning","planning","fid"},
            {"User","user","concat_ws(' ', name, surname)"},{"Client","client","name"},{"Location","location","name"},
            {"Provider","provider","name"},{"Terminal","terminal","name"},{"Cae","cae","name"},{"Product","product","name"},
            {"Role","role","name"},{"Bases","bases","name"}};
        for (String[] type : types) {
            Map<UUID, List<ObjectNode>> entities = references.get(type[0]);
            if (entities == null || entities.isEmpty()) continue;
            List<SqlRow> rows = Ebean.getServer("default").createSqlQuery("SELECT id, " + type[2] + " AS label FROM cisvia_" + type[1] + " WHERE id IN (:ids)")
                .setParameter("ids", new ArrayList<>(entities.keySet())).findList();
            for (SqlRow row : rows) {
                String label = row.getString("label");
                if (label != null && !label.trim().isEmpty()) for (ObjectNode entity : entities.get(row.getUUID("id"))) entity.put("label", label.trim());
            }
        }
        for (JsonNode item : items) for (JsonNode entity : item.path("entityDetails")) {
            if (entity.path("label").asText().equals(entity.path("id").asText())) ((ObjectNode) entity).put("label", "");
        }
    }

    public static void heartbeat(Http.Request request) {
        UUID userId = actorId(request);
        String session = Http.Context.current().session().get("cisviaSession");
        if (userId == null || session == null) throw new IllegalArgumentException("Login required");
        User user = Ebean.getServer("default").find(User.class, userId);
        if (user == null || !user.active) throw new IllegalArgumentException("Login required");
        long now = System.currentTimeMillis();
        Ebean.getServer("default").createSqlUpdate("INSERT INTO cisvia_web_presence (session_id, user_id, last_seen) VALUES (:session, :user, :at) ON CONFLICT (session_id) DO UPDATE SET last_seen = EXCLUDED.last_seen")
            .setParameter("session", UUID.fromString(session)).setParameter("user", userId).setParameter("at", now).execute();
        Ebean.getServer("default").createSqlUpdate("DELETE FROM cisvia_web_presence WHERE last_seen < :cutoff").setParameter("cutoff", now - 86400000L).execute();
    }

    public static void logout(Http.Request request) {
        String session = Http.Context.current().session().get("cisviaSession");
        Sessions.close(session);
        if (session != null) Ebean.getServer("default").createSqlUpdate("DELETE FROM cisvia_web_presence WHERE session_id = :id").setParameter("id", UUID.fromString(session)).execute();
    }
}
