package dev.smartstudio.cisvia;

import static androidx.test.espresso.Espresso.onData;
import static androidx.test.espresso.Espresso.onView;
import static androidx.test.espresso.action.ViewActions.*;
import static androidx.test.espresso.assertion.ViewAssertions.*;
import static androidx.test.espresso.matcher.ViewMatchers.*;
import static org.hamcrest.Matchers.*;
import static org.junit.Assert.*;

import android.content.Context;
import android.graphics.Bitmap;
import android.view.View;
import androidx.test.core.app.ActivityScenario;
import androidx.test.espresso.UiController;
import androidx.test.espresso.ViewAction;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;
import dev.smartstudio.cisvia.activity.LoginActivity;
import java.io.File;
import java.io.FileOutputStream;
import java.util.concurrent.atomic.AtomicInteger;
import okhttp3.mockwebserver.Dispatcher;
import okhttp3.mockwebserver.MockResponse;
import okhttp3.mockwebserver.MockWebServer;
import okhttp3.mockwebserver.RecordedRequest;
import org.hamcrest.Matcher;
import org.junit.*;
import org.junit.runner.RunWith;

/** All traffic stays in the emulator; these tests never contact the business backend. */
@RunWith(AndroidJUnit4.class)
public class CisviaFlowTest {
  private MockWebServer server;
  private ActivityScenario<LoginActivity> scenario;
  private final AtomicInteger saves = new AtomicInteger();
  private final AtomicInteger incidents = new AtomicInteger();
  private volatile int taskStatus = 0;
  private volatile int planningStatus = 6;
  private volatile boolean failLogin, failList, empty, expired;
  private final String user =
      "{\"id\":\"driver-1\",\"name\":\"Ana\",\"surname\":\"Martínez\",\"planningsToExecute\":1,\"planningsToApprove\":1,\"role\":{\"permissions\":[{\"name\":\"driver\"}]}}";

  private String task() {
    return "{\"id\":\"task-1\",\"fid\":\"T-001\",\"type\":1,\"status\":"
        + taskStatus
        + ",\"priority\":1,\"product\":\"Gasóleo A\",\"quantity\":32000,\"terminalName\":\"Terminal"
        + " de distribución del Mediterráneo\",\"chargeOrderCode\":\"OC-001\",\"address\":\"Avenida"
        + " del Puerto, 125, Barcelona\",\"latitude\":41.3,\"longitude\":2.1}";
  }

  private String planning() {
    return "{\"id\":\"planning-1\",\"fid\":\"OT-2026-IDENTIFICADOR-COMPLETO-001\",\"status\":"
        + planningStatus
        + ",\"priority\":1,\"tsStart\":1789542000000,\"tsEnd\":1789578000000,\"notes\":\"Revisar la"
        + " documentación antes de iniciar la"
        + " ruta.\",\"order\":{\"id\":\"order-1\"},\"planningTasks\":["
        + task()
        + "]}";
  }

  @Before
  public void setup() throws Exception {
    assertEquals(
        "Tests require -PcisviaApiUrl=http://127.0.0.1:19000/",
        "http://127.0.0.1:19000/",
        BuildConfig.API_BASE_URL);
    Context context = InstrumentationRegistry.getInstrumentation().getTargetContext();
    context
        .getSharedPreferences("cisvia_credentials", Context.MODE_PRIVATE)
        .edit()
        .clear()
        .commit();
    server = new MockWebServer();
    server.setDispatcher(
        new Dispatcher() {
          @Override
          public MockResponse dispatch(RecordedRequest request) {
            String path = request.getPath();
            String body = "{}";
            int code = 200;
            if (path.equals("/login")) {
              body = user;
              if (failLogin) code = 503;
            } else if (path.startsWith("/user/refresh/")) body = user;
            else if (path.startsWith("/planningTo")) {
              body = empty ? "[]" : "[" + planning() + "]";
              if (failList) code = 503;
            } else if (path.startsWith("/chargeOrder/forOrder/"))
              body = "[{\"code\":\"OC-001\",\"status\":" + (expired ? 8 : 1) + "}]";
            else if (path.startsWith("/planningTask/task-1/")) {
              taskStatus = Integer.parseInt(path.split("/")[3]);
              saves.incrementAndGet();
              body = task();
            } else if (path.equals("/planningTaskIncidence")) {
              incidents.incrementAndGet();
              body = "{\"id\":\"incident-1\"}";
            } else if (path.startsWith("/planning/planning-1/")) {
              planningStatus = Integer.parseInt(path.split("/")[3]);
              saves.incrementAndGet();
              body = planning();
            } else code = 404;
            return new MockResponse()
                .setResponseCode(code)
                .setHeader("Content-Type", "application/json")
                .setHeader("Connection", "close")
                .setBody(body);
          }
        });
    server.start(19000);
    scenario = ActivityScenario.launch(LoginActivity.class);
  }

  @After
  public void cleanup() throws Exception {
    if (scenario != null) scenario.close();
    if (server != null) server.shutdown();
  }

  private void tick() {
    onView(isRoot())
        .perform(
            new ViewAction() {
              public Matcher<View> getConstraints() {
                return isRoot();
              }

              public String getDescription() {
                return "Wait for async UI updates";
              }

              public void perform(UiController controller, View view) {
                controller.loopMainThreadForAtLeast(100);
              }
            });
  }

  private void waitFor(int id) {
    for (int i = 0; i < 60; i++) {
      boolean[] visible = {false};
      onView(isRoot())
          .check(
              (root, error) -> {
                if (root != null) {
                  View target = root.findViewById(id);
                  visible[0] =
                      target != null
                          && target.isShown()
                          && target.getGlobalVisibleRect(new android.graphics.Rect());
                }
              });
      if (visible[0]) return;
      tick();
    }
    onView(withId(id)).check(matches(isDisplayed()));
  }

  private void signIn() {
    onView(withId(R.id.login)).perform(replaceText("ana"));
    onView(withId(R.id.password)).perform(replaceText("test-password"), closeSoftKeyboard());
    onView(withId(R.id.sign_in_button)).perform(scrollTo(), click());
    waitFor(R.id.toolbar);
  }

  private void openWork() {
    signIn();
    onView(withId(R.id.work)).perform(scrollTo(), click());
    waitFor(android.R.id.list);
    for (int i = 0; i < 60; i++) {
      try {
        onData(anything()).inAdapterView(withId(android.R.id.list)).atPosition(0).perform(click());
        break;
      } catch (Exception | AssertionError error) {
        tick();
      }
    }
    waitFor(R.id.vpPager);
    for (int i = 0; i < 10; i++) tick();
  }

  private void taskButton(int id) {
    onView(withId(id)).perform(scrollTo(), click());
  }

  private void screenshot(String name) throws Exception {
    Context context = InstrumentationRegistry.getInstrumentation().getTargetContext();
    File directory = new File(context.getExternalFilesDir(null), "screenshots");
    directory.mkdirs();
    Bitmap image = InstrumentationRegistry.getInstrumentation().getUiAutomation().takeScreenshot();
    try (FileOutputStream out = new FileOutputStream(new File(directory, name + ".png"))) {
      image.compress(Bitmap.CompressFormat.PNG, 100, out);
    }
    image.recycle();
  }

  @Test
  public void loginValidationAndNetworkRecovery() throws Exception {
    screenshot("login");
    onView(withId(R.id.sign_in_button)).perform(scrollTo(), click());
    onView(withId(R.id.login))
        .check(
            matches(
                hasErrorText(
                    InstrumentationRegistry.getInstrumentation()
                        .getTargetContext()
                        .getString(R.string.error_field_required))));
    failLogin = true;
    onView(withId(R.id.login)).perform(replaceText("ana"));
    onView(withId(R.id.password)).perform(replaceText("test-password"), closeSoftKeyboard());
    onView(withId(R.id.sign_in_button)).perform(scrollTo(), click());
    waitFor(R.id.login_error);
    onView(withId(R.id.sign_in_button)).check(matches(isEnabled()));
    failLogin = false;
    onView(withId(R.id.sign_in_button)).perform(scrollTo(), click());
    waitFor(R.id.toolbar);
    onView(withId(R.id.toolbar)).check(matches(isDisplayingAtLeast(90)));
    for (int i = 0; i < 5; i++) tick();
    screenshot("home");
    onView(withContentDescription(R.string.navigation_drawer_open)).perform(click());
    onView(withId(R.id.nav_view)).check(matches(isDisplayed()));
    screenshot("menu");
  }

  @Test
  public void listFailureCanRetryAndEmptyResultClearsRows() throws Exception {
    failList = true;
    signIn();
    onView(withId(R.id.work)).perform(scrollTo(), click());
    waitFor(R.id.retry_button);
    screenshot("list-error");
    failList = false;
    empty = true;
    onView(withId(R.id.retry_button)).perform(click());
    waitFor(R.id.no_work_layout);
    screenshot("empty-list");
  }

  @Test
  public void completionValidatesQuantityAndSendsEachChangeOnce() throws Exception {
    openWork();
    screenshot("work-detail");
    taskButton(R.id.process_task_button);
    for (int i = 0; i < 10; i++) tick();
    taskButton(R.id.complete_task_button);
    onView(withId(R.id.task_quantity)).perform(scrollTo(), replaceText("0"), closeSoftKeyboard());
    onView(withId(android.R.id.button1)).perform(click());
    onView(withId(R.id.task_quantity))
        .check(
            matches(
                hasErrorText(
                    InstrumentationRegistry.getInstrumentation()
                        .getTargetContext()
                        .getString(R.string.error_quantity))));
    onView(withId(R.id.task_quantity))
        .perform(scrollTo(), replaceText("1250,75"), closeSoftKeyboard());
    onView(withId(R.id.task_quantity)).check(matches(hasErrorText(nullValue(String.class))));
    for (int i = 0; i < 10; i++) tick();
    onView(withId(android.R.id.button1)).check(matches(isDisplayingAtLeast(90)));
    onView(withId(android.R.id.button2)).check(matches(isDisplayingAtLeast(90)));
    onView(withId(android.R.id.button3)).check(matches(isDisplayingAtLeast(90)));
    screenshot("quantity");
    onView(withId(android.R.id.button1)).perform(click());
    for (int i = 0; i < 10; i++) tick();
    assertEquals(2, saves.get());
    assertEquals(2, taskStatus);
    waitFor(android.R.id.list);
  }

  @Test
  public void incidenceRequiresDetailsAndUsesIncidenceStatus() throws Exception {
    taskStatus = 1;
    openWork();
    taskButton(R.id.complete_task_button);
    onView(withId(android.R.id.button3)).perform(click());
    waitFor(R.id.text_incidenceDetails);
    onView(withId(R.id.create_incidence_button)).perform(scrollTo(), click());
    onView(withId(R.id.text_incidenceDetails))
        .check(
            matches(
                hasErrorText(
                    InstrumentationRegistry.getInstrumentation()
                        .getTargetContext()
                        .getString(R.string.error_field_required))));
    onView(withId(R.id.text_incidenceDetails))
        .perform(replaceText("No se pudo acceder a la terminal."), closeSoftKeyboard());
    screenshot("incidence");
    onView(withId(R.id.create_incidence_button)).perform(scrollTo(), click());
    for (int i = 0; i < 10; i++) tick();
    assertEquals(1, incidents.get());
    assertEquals(1, saves.get());
    assertEquals(3, taskStatus);
  }

  @Test
  public void expiredChargeOrderCannotBeAccepted() {
    planningStatus = 1;
    expired = true;
    openWork();
    onView(withId(R.id.accept_pending)).perform(scrollTo(), click());
    for (int i = 0; i < 10; i++) tick();
    onView(withId(R.id.detail_error)).perform(scrollTo());
    waitFor(R.id.detail_error);
    assertEquals(0, saves.get());
  }
}
