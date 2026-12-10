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
@Table(name = "cisvia_order_product")
public class OrderProduct extends BaseModel {
	public static final String SEQ_PREFIX = "PEP";
	public static Finder<Long, OrderProduct> find = new Finder<Long, OrderProduct>(OrderProduct.class);
	public String fid;
	@ManyToOne
	public Product product;
	public double quantity;
	public boolean matched;
	public double matchedQuantity;
	public String matchedChargeOrderProductId_csv;
	public double shippedQuantity;
	public double unloadedQuantity;
	public double confirmedQuantity;

	public OrderProduct(Product product, double quantity, boolean matched, double matchedQuantity, String matchedChargeOrderProductId_csv, double shippedQuantity, double unloadedQuantity, double confirmedQuantity) {
		this.product = product;
		this.quantity = quantity;
		this.matched = matched;
		this.matchedQuantity = matchedQuantity;
		this.matchedChargeOrderProductId_csv = matchedChargeOrderProductId_csv;
		this.shippedQuantity = shippedQuantity;
		this.unloadedQuantity = unloadedQuantity;
		this.confirmedQuantity = confirmedQuantity;
	}

	public OrderProduct(ObjectNode json) throws BadRequestException {
		this.createFromJson(json);
	}

	public static List<OrderProduct> findAll() {
		return OrderProduct.find.all();
	}

	@Override
	// @formatter:off
	public String toString() {
		return "OrderProduct{" +
 				"product=" + product +
 				", quantity=" + quantity +
 				", matched=" + matched +
 				", matchedQuantity=" + matchedQuantity +
 				", matchedChargeOrderProductId_csv=" + matchedChargeOrderProductId_csv +
 				", shippedQuantity=" + shippedQuantity +
 				", unloadedQuantity=" + unloadedQuantity +
 				", confirmedQuantity=" + confirmedQuantity +
 				", fid=" + fid +
 				", id=" + id + '}';
	}

	public void byOrderProduct(OrderProduct orderProduct) {
		this.product = orderProduct.getProduct();
		this.quantity = orderProduct.getQuantity();
		this.matched = orderProduct.isMatched();
		this.matchedQuantity = orderProduct.getMatchedQuantity();
		this.matchedChargeOrderProductId_csv = orderProduct.getMatchedChargeOrderProductId_csv();
		this.shippedQuantity = orderProduct.getShippedQuantity();
		this.unloadedQuantity = orderProduct.getUnloadedQuantity();
		this.confirmedQuantity = orderProduct.getConfirmedQuantity();
	}
}



