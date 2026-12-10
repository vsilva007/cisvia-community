package dev.smartstudio.cisvia.remote;

import dev.smartstudio.cisvia.api.ChargeOrder;
import dev.smartstudio.cisvia.api.Login;
import dev.smartstudio.cisvia.api.Planning;
import dev.smartstudio.cisvia.api.PlanningTask;
import dev.smartstudio.cisvia.api.PlanningTaskIncidence;
import java.util.HashMap;
import retrofit2.Call;
import retrofit2.http.Body;
import retrofit2.http.GET;
import retrofit2.http.Headers;
import retrofit2.http.POST;
import retrofit2.http.PUT;
import retrofit2.http.Path;

public interface APIService {

  @POST("login")
  @Headers({"Content-Type: application/json;charset=UTF-8"})
  Call<Login> login(@Body HashMap<String, Object> body);

  @POST("logout")
  Call<Void> logout();

  @GET("planning")
  @Headers({"Content-Type: application/json;charset=UTF-8"})
  Call<Planning[]> getPlannings();

  @GET("planningToExecute/{userId}")
  @Headers({"Content-Type: application/json;charset=UTF-8"})
  Call<Planning[]> getPlanningsToExecute(@Path("userId") String userId);

  @GET("planningToApprove/{userId}")
  @Headers({"Content-Type: application/json;charset=UTF-8"})
  Call<Planning[]> getPlanningsToApprove(@Path("userId") String userId);

  @GET("user/refresh/{userId}")
  @Headers({"Content-Type: application/json;charset=UTF-8"})
  Call<Login> refreshUser(@Path("userId") String userId);

  @PUT("planning/{planningId}/{status}/{userId}")
  Call<Planning> updatePlanningStatus(
      @Path("planningId") String planningId,
      @Path("status") int status,
      @Path("userId") String userId);

  @PUT("planningTask/{planningTaskId}/{status}/{quantity}/{userId}")
  Call<PlanningTask> updatePlanningTaskStatus(
      @Path("planningTaskId") String planningTaskId,
      @Path("status") int status,
      @Path("quantity") double quantity,
      @Path("userId") String userId);

  @POST("planningTaskIncidence")
  @Headers({"Content-Type: application/json;charset=UTF-8"})
  Call<PlanningTaskIncidence> createPlanningTaskIncidence(@Body HashMap<String, Object> body);

  @GET("chargeOrder/forOrder/{id}")
  @Headers({"Content-Type: application/json;charset=UTF-8"})
  Call<ChargeOrder[]> getChargeOrderWithOrderId(@Path("id") String id);
}
