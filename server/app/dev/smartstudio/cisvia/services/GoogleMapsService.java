package dev.smartstudio.cisvia.services;

import com.typesafe.config.Config;
import com.fasterxml.jackson.databind.node.ObjectNode;
import io.ebean.Ebean;
import io.ebean.SqlRow;
import play.db.Database;
import play.db.NamedDatabase;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import play.libs.Json;
import play.mvc.*;
import javax.inject.Inject;
import javax.inject.Singleton;
import java.net.URI;
import java.time.*;
import java.util.*;

@Singleton
public class GoogleMapsService {
    private final Config config;
    private final Database database;

    @Inject
    public GoogleMapsService(Config config, @NamedDatabase("default") Database database) { this.config = config; this.database = database; }

    public String browserKey() { return config.getString("maps.googleBrowserKey").trim(); }
    public boolean enabled() { return !browserKey().isEmpty(); }
    private boolean limited() { return config.getBoolean("maps.googleQuotaEnabled"); }
    private int limit() { return Math.max(0, config.getInt("maps.googleDailyLimit")); }
    private ZoneId zone() { return ZoneId.of(config.getString("maps.googleQuotaTimezone")); }

    public ObjectNode usage() {
        LocalDate today = LocalDate.now(zone());
        SqlRow row = Ebean.getServer("default").createSqlQuery("SELECT requests FROM cisvia_google_maps_usage WHERE day = CAST(:day AS date)").setParameter("day", today.toString()).findOne();
        long used = row == null ? 0 : row.getLong("requests");
        return Json.newObject().put("enabled", limited()).put("configured", enabled()).put("limit", limit()).put("requests", used)
            .put("remaining", Math.max(0, limit() - used)).put("day", today.toString()).put("timezone", zone().getId());
    }

    public String origin(Http.Request request) {
        String header = request.getHeader("Origin");
        if (header == null) header = request.getHeader("Referer");
        if (header != null) {
            URI uri = URI.create(header);
            String host = uri.getHost();
            String requestHost = URI.create("http://" + request.host()).getHost();
            if (host == null || uri.getUserInfo() != null || !("https".equals(uri.getScheme()) || "http".equals(uri.getScheme()))) throw new IllegalArgumentException("Invalid origin");
            boolean accepted = host.equalsIgnoreCase(requestHost) || config.getStringList("play.filters.hosts.allowed").stream().anyMatch(allowed -> host.equalsIgnoreCase(allowed));
            if (!accepted) throw new IllegalArgumentException("Invalid origin");
            return uri.getScheme() + "://" + uri.getRawAuthority();
        }
        return (request.secure() ? "https://" : "http://") + request.host();
    }

    public boolean reserve(String origin) {
        String sql = "WITH reservation AS (INSERT INTO cisvia_google_maps_usage (day, requests) SELECT CAST(? AS date), 1 WHERE NOT ? OR ? > 0 " +
            "ON CONFLICT (day) DO UPDATE SET requests = cisvia_google_maps_usage.requests + 1 WHERE NOT ? OR cisvia_google_maps_usage.requests < ? RETURNING day) " +
            "INSERT INTO cisvia_google_maps_domain_usage (day, domain, requests) SELECT day, ?, 1 FROM reservation " +
            "ON CONFLICT (day, domain) DO UPDATE SET requests = cisvia_google_maps_domain_usage.requests + 1 RETURNING requests";
        try (Connection connection = database.getConnection(false); PreparedStatement statement = connection.prepareStatement(sql)) {
            statement.setString(1, LocalDate.now(zone()).toString());
            statement.setBoolean(2, limited()); statement.setInt(3, limit());
            statement.setBoolean(4, limited()); statement.setInt(5, limit()); statement.setString(6, origin);
            boolean reserved;
            try (ResultSet rows = statement.executeQuery()) { reserved = rows.next(); }
            connection.commit();
            return reserved;
        } catch (SQLException e) {
            throw new IllegalStateException("Google quota could not be reserved", e);
        }
    }

    public long retryAfter() {
        ZonedDateTime now = ZonedDateTime.now(zone());
        return Math.max(1, Duration.between(now, now.toLocalDate().plusDays(1).atStartOfDay(zone())).getSeconds());
    }
}
