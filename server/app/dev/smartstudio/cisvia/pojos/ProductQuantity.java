package dev.smartstudio.cisvia.pojos;

import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Getter
@Setter
public class ProductQuantity {
	private UUID id;
	private double quantity;
	private UUID chargeOrderProductId;

	public ProductQuantity(UUID id, double quantity, UUID chargeOrderProductId) {
		this.id = id;
		this.quantity = quantity;
		this.chargeOrderProductId = chargeOrderProductId;
	}

	@Override
	public String toString() {
		return "ProductQuantity{" + "id=" + id + ", quantity=" + quantity + ", chargeOrderProductId=" + chargeOrderProductId + '}';
	}
}
