package dev.smartstudio.cisvia.models;

import com.fasterxml.jackson.databind.node.ObjectNode;
import dev.smartstudio.cisvia.exceptions.BadRequestException;
import io.ebean.Finder;
import lombok.Getter;
import lombok.Setter;

import javax.persistence.Entity;
import javax.persistence.ManyToOne;
import javax.persistence.Table;
import java.util.List;

@Entity
@Getter
@Setter
@Table(name = "cisvia_charge_order_product")
public class ChargeOrderProduct extends BaseModel {
	public static final String SEQ_PREFIX = "OCP";
	public static Finder<Long, ChargeOrderProduct> find = new Finder<Long, ChargeOrderProduct>(ChargeOrderProduct.class);
	public String fid;
	@ManyToOne
	public Product product;
	public double quantity;
	public double price;
	public double loadedQuantity;
	public double confirmedQuantity;

	public ChargeOrderProduct(Product product, double quantity, double price, double loadedQuantity, double confirmedQuantity) {
		this.product = product;
		this.quantity = quantity;
		this.price = price;
		this.loadedQuantity = loadedQuantity;
		this.confirmedQuantity = confirmedQuantity;
	}

	public ChargeOrderProduct(ObjectNode json) throws BadRequestException {
		this.createFromJson(json);
	}

	public static List<ChargeOrderProduct> findAll() {
		return ChargeOrderProduct.find.all();
	}

	@Override
	// @formatter:off
	public String toString() {
		return "ChargeOrderProduct{" +
 				"product=" + product +
 				", quantity=" + quantity +
 				", price=" + price +
 				", loadedQuantity=" + loadedQuantity +
 				", confirmedQuantity=" + confirmedQuantity +
 				", fid=" + fid + ", id=" + id + '}';
	}

	public void byOrderProduct(ChargeOrderProduct chargeOrderProduct) {
		this.product = chargeOrderProduct.getProduct();
		this.quantity = chargeOrderProduct.getQuantity();
		this.price = chargeOrderProduct.getPrice();
		this.loadedQuantity = chargeOrderProduct.getLoadedQuantity();
		this.confirmedQuantity = chargeOrderProduct.getConfirmedQuantity();
	}
}



