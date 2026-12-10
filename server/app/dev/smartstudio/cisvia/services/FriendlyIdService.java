package dev.smartstudio.cisvia.services;

import io.ebean.Ebean;
import java.security.SecureRandom;

public final class FriendlyIdService {
    private static final char[] ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ".toCharArray();
    private static final SecureRandom RANDOM = new SecureRandom();
    private FriendlyIdService() {}

    public static String next(String prefix) {
        String normalized = "P".equals(prefix) ? "PL" : prefix.substring(0, 2);
        for (int attempt = 0; attempt < 64; attempt++) {
            StringBuilder value = new StringBuilder(normalized).append('_');
            for (int i = 0; i < 10; i++) value.append(ALPHABET[RANDOM.nextInt(ALPHABET.length)]);
            String fid = value.toString();
            if (Ebean.getServer("default").createSqlUpdate("INSERT INTO cisvia_friendly_id (fid) VALUES (:fid) ON CONFLICT (fid) DO NOTHING")
                    .setParameter("fid", fid).execute() == 1) return fid;
        }
        throw new IllegalStateException("Unable to reserve a unique friendly identifier");
    }
}
