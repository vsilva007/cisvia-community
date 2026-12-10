package dev.smartstudio.cisvia.models;

import com.fasterxml.jackson.databind.node.ObjectNode;
import dev.smartstudio.cisvia.exceptions.BadRequestException;
import io.ebean.Finder;
import lombok.Getter;
import lombok.Setter;

import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.Table;
import java.util.List;

@Entity
@Getter
@Setter
@Table(name = "cisvia_product")
public class Product extends AXBaseModel {
	public static final String SEQ_PREFIX = "PROD";
	public static Finder<Long, Product> find = new Finder<Long, Product>(Product.class);
	public String fid;
	public String name;

	public Product(String name, String uuid, String enterpriseId) {
		this(name);
		this.uuid = uuid;
		this.enterpriseId = enterpriseId;
	}

	public Product(String name) {
		this.name = name;
	}

	public Product(ObjectNode json) throws BadRequestException {
		this.createFromJson(json);
	}

	public static List<Product> findAll() {
		return Product.find.all();
	}

	@Override
	// @formatter:off
	public String toString() {
		return "Product{" +
 				"name='" + name + '\'' +
 				", fid=" + fid +
 				", uuid=" + uuid +
 				", enterpriseId=" + enterpriseId +
 				", id=" + id + '}';
	}

	public void byProduct(Product product) {
		this.name = product.getName();
		this.uuid = product.getUuid();
		this.enterpriseId = product.getEnterpriseId();
	}
}



