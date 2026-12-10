package dev.smartstudio.cisvia.adapters;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonRootName;
import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Getter
@Setter
@JsonIgnoreProperties(ignoreUnknown = true)
@JsonRootName("productQuantities")
public class ProductQuantities {
	private UUID productId;
	private byte type;
	private double loadedQuantity;
	private double unloadedQuantity;
	private double shippedQuantity;
	private double confirmedQuantity;

	public ProductQuantities(UUID productId, byte type, double loadedQuantity, double unloadedQuantity, double shippedQuantity, double confirmedQuantity) {
		this.productId = productId;
		this.type = type;
		this.loadedQuantity = loadedQuantity;
		this.unloadedQuantity = unloadedQuantity;
		this.shippedQuantity = shippedQuantity;
		this.confirmedQuantity = confirmedQuantity;
	}

	@Override
	public String toString() {
		return "ProductQuantities{" + "productId=" + productId + ", type=" + type + ", loadedQuantity=" + loadedQuantity + ", unloadedQuantity=" + unloadedQuantity + ", shippedQuantity=" + shippedQuantity + ", confirmedQuantity=" + confirmedQuantity
				+ '}';
	}
}
