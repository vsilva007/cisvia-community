package dev.smartstudio.cisvia.models;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.databind.node.ObjectNode;
import dev.smartstudio.cisvia.exceptions.BadRequestException;
import io.ebean.Finder;
import lombok.Getter;
import lombok.Setter;

import javax.persistence.*;
import java.util.List;
import java.util.Set;

@Entity
@Getter
@Setter
@Table(name = "cisvia_order_client")
public class OrderClient extends BaseModel {
	public static final String SEQ_PREFIX = "PEC";
	public static Finder<Long, OrderClient> find = new Finder<Long, OrderClient>(OrderClient.class);
	public String fid;
	@ManyToOne
	@JsonIgnoreProperties({ "locations" })
	public Client client;
	@ManyToOne
	@JsonIgnoreProperties({ "client", "basesList" })
	public Location location;
	@OneToMany(cascade = CascadeType.ALL)
	public Set<OrderProduct> products;

	public OrderClient(Client client, Location location, Set<OrderProduct> products) {
		this.client = client;
		this.location = location;
		this.products = products;
	}

	public OrderClient(ObjectNode json) throws BadRequestException {
		this.createFromJson(json);
	}

	public static List<OrderClient> findAll() {
		return OrderClient.find.all();
	}

	@Override
	// @formatter:off
	public String toString() {
		return "OrderClient{" +
 				"client=" + client +
 				", location=" + location +
 				", products=" + products +
 				", fid=" + fid +
 				", id=" + id + '}';
	}

	public void byOrderClient(OrderClient orderClient) {
		this.client = orderClient.getClient();
		this.location = orderClient.getLocation();
		this.products = orderClient.getProducts();
	}
}



