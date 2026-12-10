package dev.smartstudio.cisvia.task;

import dev.smartstudio.cisvia.activity.*;
import dev.smartstudio.cisvia.api.*;
import dev.smartstudio.cisvia.remote.APIBuilder;
import retrofit2.Call;

public final class GetChargeOrdersForPlanningTask extends ApiTask<ChargeOrder[]> {
  private final WorkDetailActivity delegate;
  private final String orderId;
  private final boolean openFragment;

  public GetChargeOrdersForPlanningTask(
      WorkDetailActivity delegate, String orderId, boolean openFragment) {
    super(delegate);
    this.delegate = delegate;
    this.orderId = orderId;
    this.openFragment = openFragment;
  }

  @Override
  protected Call<ChargeOrder[]> request() {
    return APIBuilder.getAPIService().getChargeOrderWithOrderId(orderId);
  }

  @Override
  protected void onSuccess(ChargeOrder[] value) {
    delegate.chargeOrdersLoaded(value, openFragment);
  }

  @Override
  protected void onFailure(int code) {
    delegate.chargeOrdersFailed();
  }
}
