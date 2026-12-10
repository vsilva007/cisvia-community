package dev.smartstudio.cisvia;

import static org.junit.Assert.*;

import androidx.lifecycle.Lifecycle;
import androidx.lifecycle.LifecycleOwner;
import androidx.lifecycle.LifecycleRegistry;
import dev.smartstudio.cisvia.task.ApiTask;
import okhttp3.Request;
import okio.Timeout;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.annotation.Config;
import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

@RunWith(RobolectricTestRunner.class)
@Config(sdk = 35)
public class ApiTaskTest {
  static class Owner implements LifecycleOwner {
    LifecycleRegistry lifecycle = new LifecycleRegistry(this);

    public Lifecycle getLifecycle() {
      return lifecycle;
    }
  }

  static class FakeCall implements Call<String> {
    Callback<String> callback;
    boolean cancelled;
    int count;

    public Response<String> execute() {
      throw new UnsupportedOperationException();
    }

    public void enqueue(Callback<String> c) {
      callback = c;
      count++;
    }

    public boolean isExecuted() {
      return count > 0;
    }

    public void cancel() {
      cancelled = true;
    }

    public boolean isCanceled() {
      return cancelled;
    }

    public Call<String> clone() {
      return new FakeCall();
    }

    public Request request() {
      return new Request.Builder().url("https://localhost/").build();
    }

    public Timeout timeout() {
      return Timeout.NONE;
    }
  }

  @Test
  public void cancelsWithScreenAndIgnoresLateResponse() {
    Owner owner = new Owner();
    owner.lifecycle.handleLifecycleEvent(Lifecycle.Event.ON_CREATE);
    FakeCall call = new FakeCall();
    int[] outcomes = {0};
    ApiTask<String> task =
        new ApiTask<String>(owner) {
          protected Call<String> request() {
            return call;
          }

          protected void onSuccess(String data) {
            outcomes[0]++;
          }

          protected void onFailure(int code) {
            outcomes[0]++;
          }
        };
    task.execute();
    task.execute();
    assertEquals(1, call.count);
    owner.lifecycle.handleLifecycleEvent(Lifecycle.Event.ON_DESTROY);
    assertTrue(call.cancelled);
    call.callback.onResponse(call, Response.success("late"));
    assertEquals(0, outcomes[0]);
  }

  @Test
  public void emptySuccessIsReportedAsFailure() {
    Owner owner = new Owner();
    owner.lifecycle.handleLifecycleEvent(Lifecycle.Event.ON_CREATE);
    FakeCall call = new FakeCall();
    int[] code = {-1};
    new ApiTask<String>(owner) {
      protected Call<String> request() {
        return call;
      }

      protected void onSuccess(String data) {
        fail("Null response must not reach UI");
      }

      protected void onFailure(int status) {
        code[0] = status;
      }
    }.execute();
    call.callback.onResponse(call, Response.success(null));
    assertEquals(200, code[0]);
  }
}
