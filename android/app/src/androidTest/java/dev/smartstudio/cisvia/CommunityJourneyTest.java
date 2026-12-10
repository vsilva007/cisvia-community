package dev.smartstudio.cisvia;

import android.os.Bundle;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;
import dev.smartstudio.cisvia.api.Login;
import dev.smartstudio.cisvia.api.Planning;
import dev.smartstudio.cisvia.api.PlanningTask;
import dev.smartstudio.cisvia.remote.APIBuilder;
import dev.smartstudio.cisvia.remote.APIService;
import java.util.HashMap;
import org.junit.Test;
import org.junit.runner.RunWith;
import retrofit2.Call;
import retrofit2.Response;
import static org.junit.Assert.*;
import static org.junit.Assume.assumeTrue;

@RunWith(AndroidJUnit4.class)
public class CommunityJourneyTest {
    private static <T> T success(Call<T> call) throws Exception {
        Response<T> response = call.execute();
        assertTrue("HTTP " + response.code(), response.isSuccessful());
        return response.body();
    }

    @Test public void driverCompletesTheSyntheticAssignment() throws Exception {
        Bundle args = InstrumentationRegistry.getArguments();
        assumeTrue(args.containsKey("communityPassword"));
        APIService api = APIBuilder.getAPIService();
        HashMap<String, Object> credentials = new HashMap<>();
        credentials.put("login", args.getString("communityLogin"));
        credentials.put("password", args.getString("communityPassword"));
        Login user = success(api.login(credentials));
        Planning[] pending = success(api.getPlanningsToApprove(user.getId()));
        assertEquals(1, pending.length);
        assertEquals("EJ-PLAN", pending[0].getFid());
        success(api.updatePlanningStatus(pending[0].getId(), 6, user.getId()));
        Planning active = success(api.getPlanningsToExecute(user.getId()))[0];
        assertEquals(2, active.getPlanningTasks().size());
        HashMap<String, String> task = new HashMap<>();
        task.put("id", active.getPlanningTasks().get(0).getId());
        HashMap<String, Object> incidence = new HashMap<>();
        incidence.put("notes", "Incidencia sintética desde Android");
        incidence.put("planningTask", task);
        success(api.createPlanningTaskIncidence(incidence));
        for (PlanningTask item : active.getPlanningTasks()) {
            success(api.updatePlanningTaskStatus(item.getId(), 1, 0, user.getId()));
            success(api.updatePlanningTaskStatus(item.getId(), 2, item.getQuantity(), user.getId()));
        }
        success(api.logout());
        assertEquals(401, api.getPlanningsToExecute(user.getId()).execute().code());
    }
}
