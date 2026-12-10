package dev.smartstudio.cisvia.services;

import com.fasterxml.jackson.databind.node.ObjectNode;
import dev.smartstudio.cisvia.http.ApiErrors;
import dev.smartstudio.cisvia.models.ChargeOrder;
import org.junit.Test;
import play.libs.Json;
import java.sql.SQLException;
import static org.junit.Assert.*;

public class ApiFailureTest {
    @Test public void databaseConflictsHaveControlledStatuses() {
        assertEquals(409, ApiErrors.response(new RuntimeException(new SQLException("private SQL detail", "23503")), 500).status());
        assertEquals(409, ApiErrors.response(new RuntimeException(new SQLException("private SQL detail", "23505")), 500).status());
        assertEquals(400, ApiErrors.response(new SQLException("private SQL detail", "23502"), 500).status());
    }
    @Test public void chargeOrderAcceptsExpandedOrNullNestedClientsAsReferences() throws Exception {
        for (String clients : new String[]{"null", "[]", "[null]", "[{\"client\":null,\"products\":null}]"}) {
            ObjectNode json = (ObjectNode) Json.parse("{\"id\":\"11111111-1111-1111-1111-111111111111\",\"order\":{\"id\":\"22222222-2222-2222-2222-222222222222\",\"clients\":"+clients+"},\"products\":[]}");
            ChargeOrder value = new ChargeOrder(json);
            assertEquals("22222222-2222-2222-2222-222222222222", value.getOrder().getId().toString());
            assertEquals(json.path("id").asText(), value.getId().toString());
            assertTrue(json.path("order").has("clients"));
        }
    }
}
