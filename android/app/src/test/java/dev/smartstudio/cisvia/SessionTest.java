package dev.smartstudio.cisvia;

import dev.smartstudio.cisvia.remote.RetrofitClient;
import java.util.HashMap;
import okhttp3.mockwebserver.MockResponse;
import okhttp3.mockwebserver.MockWebServer;
import okhttp3.mockwebserver.RecordedRequest;
import dev.smartstudio.cisvia.remote.APIService;
import org.junit.Test;
import static org.junit.Assert.*;

public class SessionTest {
    @Test public void retainsOnlyTheCurrentLoginSession() throws Exception {
        try (MockWebServer server = new MockWebServer()) {
            server.start();
            String base = server.url("/backend/").toString();
            APIService api = RetrofitClient.getClient(base).create(APIService.class);
            server.enqueue(new MockResponse().setHeader("Set-Cookie", "session=test; HttpOnly; Path=/").setBody("{}"));
            api.login(new HashMap<>()).execute();
            RecordedRequest login = server.takeRequest();
            assertEquals("/backend/login", login.getPath());
            assertEquals("1", login.getHeader("X-Cisvia-Request"));
            server.enqueue(new MockResponse().setBody("[]"));
            api.getPlanningsToApprove("driver").execute();
            assertEquals("session=test", server.takeRequest().getHeader("Cookie"));
            server.enqueue(new MockResponse().setResponseCode(204));
            RetrofitClient.logout();
            RecordedRequest logout = server.takeRequest();
            assertEquals("/backend/logout", logout.getPath());
            assertEquals("session=test", logout.getHeader("Cookie"));
            server.enqueue(new MockResponse().setBody("[]"));
            RetrofitClient.getClient(base).create(APIService.class).getPlanningsToApprove("driver").execute();
            assertNull(server.takeRequest().getHeader("Cookie"));
        }
    }
}
