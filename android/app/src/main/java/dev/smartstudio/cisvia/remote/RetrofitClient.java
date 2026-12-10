package dev.smartstudio.cisvia.remote;

import java.util.concurrent.TimeUnit;
import okhttp3.OkHttpClient;
import okhttp3.Cookie;
import okhttp3.CookieJar;
import okhttp3.HttpUrl;
import java.util.ArrayList;
import java.util.List;
import retrofit2.Retrofit;
import retrofit2.converter.gson.GsonConverterFactory;

public final class RetrofitClient {
  private static Retrofit retrofit;
  private static String currentUrl;

  private static final class SessionJar implements CookieJar {
    private final List<Cookie> cookies = new ArrayList<>();
    @Override public synchronized void saveFromResponse(HttpUrl url, List<Cookie> incoming) {
      for (Cookie fresh : incoming) {
        cookies.removeIf(old -> old.name().equals(fresh.name()) && old.domain().equals(fresh.domain()) && old.path().equals(fresh.path()));
        if (fresh.expiresAt() > System.currentTimeMillis()) cookies.add(fresh);
      }
    }

    @Override public synchronized List<Cookie> loadForRequest(HttpUrl url) {
      cookies.removeIf(cookie -> cookie.expiresAt() <= System.currentTimeMillis());
      List<Cookie> result = new ArrayList<>();
      for (Cookie cookie : cookies) if (cookie.matches(url)) result.add(cookie);
      return result;
    }
  }

  public static synchronized void clearSession() {
    retrofit = null;
    currentUrl = null;
  }

  public static synchronized void logout() {
    if (retrofit == null) return;
    retrofit.create(APIService.class).logout().enqueue(new retrofit2.Callback<Void>() {
      @Override public void onResponse(retrofit2.Call<Void> call, retrofit2.Response<Void> response) {}
      @Override public void onFailure(retrofit2.Call<Void> call, Throwable error) {}
    });
    clearSession();
  }

  private RetrofitClient() {}

  public static synchronized Retrofit getClient(String baseUrl) {
    if (retrofit == null || !baseUrl.equals(currentUrl)) {
      OkHttpClient client =
          new OkHttpClient.Builder()
              .cookieJar(new SessionJar())
              .addInterceptor(chain -> chain.proceed(chain.request().newBuilder().header("X-Cisvia-Request", "1").build()))
              .connectTimeout(15, TimeUnit.SECONDS)
              .readTimeout(30, TimeUnit.SECONDS)
              .callTimeout(40, TimeUnit.SECONDS)
              .retryOnConnectionFailure(false)
              .build();
      retrofit =
          new Retrofit.Builder()
              .baseUrl(baseUrl)
              .client(client)
              .addConverterFactory(GsonConverterFactory.create())
              .build();
      currentUrl = baseUrl;
    }
    return retrofit;
  }
}
