package dev.smartstudio.cisvia.services;

import com.auth0.jwt.JWT;
import com.auth0.jwt.algorithms.Algorithm;
import com.auth0.jwt.interfaces.DecodedJWT;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.typesafe.config.Config;
import io.ebean.Ebean;
import io.ebean.SqlRow;
import play.libs.Json;
import javax.inject.Inject;
import javax.inject.Singleton;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.UUID;

@Singleton
public class DemoTokenService {
    private static final String ISSUER = "cisvia_demo_invitation";
    private final Algorithm algorithm;
    @Inject public DemoTokenService(Config config) {
        algorithm = Algorithm.HMAC256(config.getString("play.http.secret.key").getBytes(StandardCharsets.UTF_8));
    }
    public static int cleanExpired() {
        return Ebean.getServer("default").createSqlUpdate("DELETE FROM cisvia_demo_token WHERE expires_at <= :now")
            .setParameter("now", System.currentTimeMillis()).execute();
    }
    public static boolean activeSession(String id, String version) {
        if (id == null || version == null) return false;
        try {
            return Ebean.getServer("default").createSqlQuery("SELECT id FROM cisvia_demo_token WHERE id=:id AND version=:version AND expires_at>:now")
                .setParameter("id", UUID.fromString(id)).setParameter("version", UUID.fromString(version))
                .setParameter("now", System.currentTimeMillis()).findOne() != null;
        } catch (IllegalArgumentException e) { return false; }
    }
    public SqlRow verify(String token) {
        if (token == null || token.length() > 4096) return null;
        DecodedJWT jwt;
        try {
            jwt = JWT.require(algorithm).withIssuer(ISSUER).withAudience("cisvia-demo").build().verify(token);
            UUID.fromString(jwt.getSubject());
            UUID.fromString(jwt.getId());
        } catch (Exception e) { return null; }
        SqlRow row = find(UUID.fromString(jwt.getSubject()));
        return row != null && row.getUUID("version").toString().equals(jwt.getId()) ? row : null;
    }
    public SqlRow find(UUID id) {
        return Ebean.getServer("default").createSqlQuery("SELECT * FROM cisvia_demo_token WHERE id=:id AND expires_at>:now")
            .setParameter("id", id).setParameter("now", System.currentTimeMillis()).findOne();
    }
    public ObjectNode json(SqlRow row) {
        String token = JWT.create().withIssuer(ISSUER).withAudience("cisvia-demo")
            .withSubject(row.getUUID("id").toString()).withJWTId(row.getUUID("version").toString())
            .withIssuedAt(new Date(row.getLong("issued_at"))).withExpiresAt(new Date(row.getLong("expires_at"))).sign(algorithm);
        return Json.newObject().put("id", row.getUUID("id").toString()).put("name", row.getString("name"))
            .put("issuedAt", row.getLong("issued_at")).put("expiresAt", row.getLong("expires_at")).put("token", token);
    }
    public ObjectNode save(UUID id, UUID actor, JsonNode body) {
        if (body == null || !body.isObject()) throw new IllegalArgumentException();
        String name = body.path("name").asText("").trim();
        JsonNode value = body.get("duration");
        if (name.isEmpty() || name.length() > 160 || (value != null && (!value.isIntegralNumber() || !value.canConvertToLong()))) throw new IllegalArgumentException();
        long duration = value == null ? 24 : value.asLong();
        String unit = body.path("unit").asText("hours");
        long factor;
        switch (unit) {
            case "hours": factor = 3600000L; break;
            case "days": factor = 86400000L; break;
            case "weeks": factor = 604800000L; break;
            default: throw new IllegalArgumentException();
        }
        long issued = System.currentTimeMillis() / 1000 * 1000;
        long expires;
        try { expires = Math.addExact(issued, Math.multiplyExact(duration, factor)); }
        catch (ArithmeticException e) { throw new IllegalArgumentException(); }
        if (duration <= 0 || expires > 253402300799000L) throw new IllegalArgumentException();
        UUID version = UUID.randomUUID();
        if (id == null) {
            id = UUID.randomUUID();
            Ebean.getServer("default").createSqlUpdate("INSERT INTO cisvia_demo_token(id,version,name,issued_at,expires_at,created_by) VALUES(:id,:version,:name,:issued,:expires,:actor)")
                .setParameter("id",id).setParameter("version",version).setParameter("name",name)
                .setParameter("issued",issued).setParameter("expires",expires).setParameter("actor",actor).execute();
        } else {
            int changed = Ebean.getServer("default").createSqlUpdate("UPDATE cisvia_demo_token SET version=:version,name=:name,issued_at=:issued,expires_at=:expires WHERE id=:id AND expires_at>:now")
                .setParameter("id",id).setParameter("version",version).setParameter("name",name)
                .setParameter("issued",issued).setParameter("expires",expires).setParameter("now",System.currentTimeMillis()).execute();
            if (changed == 0) return null;
        }
        return json(find(id));
    }
}
