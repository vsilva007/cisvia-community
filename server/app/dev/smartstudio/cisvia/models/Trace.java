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
@Table(name = "cisvia_trace_log")
public class Trace extends BaseModel {
	public static final String SEQ_PREFIX = "TRACE";
	public static Finder<Long, Trace> find = new Finder<Long, Trace>(Trace.class);
	public String fid;
	public long actionId;
	@ManyToOne(optional = true)
	public Order order;
	@ManyToOne(optional = true)
	public ChargeOrder chargeOrder;
	@ManyToOne(optional = false)
	public User user;
	public float timestamp;

	public Trace(String fid, long actionId, Order order, ChargeOrder chargeOrder, User user, float timestamp) {
		this.fid = fid;
		this.actionId = actionId;
		this.order = order;
		this.chargeOrder = chargeOrder;
		this.user = user;
		this.timestamp = timestamp;
	}

	public Trace(ObjectNode json) throws BadRequestException {
		this.createFromJson(json);
	}

	public static List<Trace> findAll() {
		return Trace.find.all();
	}

	@Override
	// @formatter:off
	public String toString() {
		return "Trace{" +
 				"fid='" + fid + '\'' +
 				", actionId=" + actionId +
 				", orderId=" + (order != null ? order.toString() : "") +
 				", chargeOrder=" + (chargeOrder != null ? chargeOrder.toString() : "") +
 				", user=" + (user != null ?	user.toString() : "") +
 				", timestamp=" + timestamp +
 				", id=" + id + '}';
	}
}



