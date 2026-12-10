package dev.smartstudio.cisvia.security;

import org.junit.Test;
import static org.junit.Assert.*;

public class PasswordsTest {
    @Test public void verifiesSaltedPasswords() {
        String password = java.util.UUID.randomUUID().toString();
        String encoded = Passwords.hash(password);
        assertTrue(Passwords.matches(password, encoded));
        assertFalse(Passwords.matches(password + "x", encoded));
        assertNotEquals(encoded, Passwords.hash(password));
        assertFalse(Passwords.matches(password, "!token-only"));
        assertFalse(Passwords.matches(null, encoded));
    }
}
