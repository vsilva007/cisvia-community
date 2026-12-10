package dev.smartstudio.cisvia.security;

import io.ebean.Ebean;
import io.ebean.SqlRow;
import java.util.UUID;

public final class Sessions {
    private Sessions() {}

    public static String open(UUID user) {
        UUID id = UUID.randomUUID();
        Ebean.getServer("default").createSqlUpdate(
            "INSERT INTO cisvia_session(id,user_id,expires_at) VALUES(:id,:user,current_timestamp + interval '12 hours')")
            .setParameter("id", id).setParameter("user", user).execute();
        return id.toString();
    }

    public static UUID owner(String sessionId) {
        if (sessionId == null) return null;
        SqlRow session = Ebean.getServer("default").createSqlQuery(
            "SELECT user_id FROM cisvia_session WHERE id=:id AND expires_at > current_timestamp")
            .setParameter("id", UUID.fromString(sessionId)).findOne();
        return session == null ? null : session.getUUID("user_id");
    }

    public static void close(String sessionId) {
        if (sessionId != null) Ebean.getServer("default").createSqlUpdate(
            "DELETE FROM cisvia_session WHERE id=:id").setParameter("id", UUID.fromString(sessionId)).execute();
    }

    public static void closeForUser(UUID userId) {
        Ebean.getServer("default").createSqlUpdate("DELETE FROM cisvia_session WHERE user_id=:user")
            .setParameter("user", userId).execute();
    }

    public static void cleanExpired() {
        Ebean.getServer("default").createSqlUpdate("DELETE FROM cisvia_session WHERE expires_at <= current_timestamp").execute();
    }
}
