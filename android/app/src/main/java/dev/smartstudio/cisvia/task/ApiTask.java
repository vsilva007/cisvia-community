package dev.smartstudio.cisvia.task;

import androidx.annotation.NonNull;
import androidx.lifecycle.DefaultLifecycleObserver;
import androidx.lifecycle.Lifecycle;
import androidx.lifecycle.LifecycleOwner;
import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

/** One request per task, delivered on the UI thread and cancelled with its screen. */
public abstract class ApiTask<T> implements DefaultLifecycleObserver {
  private final LifecycleOwner owner;
  private Call<T> call;
  private boolean started;

  protected ApiTask(LifecycleOwner owner) {
    this.owner = owner;
  }

  protected abstract Call<T> request();

  protected abstract void onSuccess(T value);

  protected abstract void onFailure(int code);

  public final ApiTask<T> execute() {
    if (started || owner.getLifecycle().getCurrentState() == Lifecycle.State.DESTROYED) return this;
    started = true;
    owner.getLifecycle().addObserver(this);
    try {
      call = request();
      call.enqueue(
          new Callback<T>() {
            @Override
            public void onResponse(@NonNull Call<T> request, @NonNull Response<T> response) {
              if (!active()) return;
              owner.getLifecycle().removeObserver(ApiTask.this);
              if (response.isSuccessful() && response.body() != null) onSuccess(response.body());
              else ApiTask.this.onFailure(response.code());
            }

            @Override
            public void onFailure(@NonNull Call<T> request, @NonNull Throwable error) {
              if (!active()) return;
              owner.getLifecycle().removeObserver(ApiTask.this);
              ApiTask.this.onFailure(0);
            }
          });
    } catch (RuntimeException error) {
      owner.getLifecycle().removeObserver(this);
      onFailure(0);
    }
    return this;
  }

  private boolean active() {
    return !call.isCanceled()
        && owner.getLifecycle().getCurrentState() != Lifecycle.State.DESTROYED;
  }

  public final void cancel(boolean ignored) {
    if (call != null) call.cancel();
    owner.getLifecycle().removeObserver(this);
  }

  @Override
  public void onDestroy(@NonNull LifecycleOwner owner) {
    cancel(true);
  }
}
