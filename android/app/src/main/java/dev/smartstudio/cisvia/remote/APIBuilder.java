package dev.smartstudio.cisvia.remote;

import dev.smartstudio.cisvia.BuildConfig;

public final class APIBuilder {
  private APIBuilder() {}

  public static APIService getAPIService() {
    return RetrofitClient.getClient(BuildConfig.API_BASE_URL).create(APIService.class);
  }
}
