package dev.smartstudio.cisvia.models;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import dev.smartstudio.cisvia.exceptions.BadRequestException;
import io.ebean.Finder;
import lombok.Getter;
import lombok.Setter;
import play.libs.Json;

import javax.persistence.*;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;

@Entity
@Getter
@Setter
@Table(name = "cisvia_order")
public class Order extends AXBaseModel {
	public static final String SEQ_PREFIX = "PE";
	public static final String DEFAULT_UUID = "00000000-0000-0000-0000-000000000000";
	public static final byte STATUS_NEW = 0;
	public static final byte STATUS_READY = 1;
	public static final byte STATUS_COMPLETE = 2;
	public static final byte STATUS_PLANIFIED = 3;
	public static final byte STATUS_CONSTRUCTION = 4;
	public static final byte STATUS_PLANIFIED_NO_OC = 5;
	public static final byte STATUS_PLANIFIED_CONSTRUCTION = 6;
	public static Finder<Long, Order> find = new Finder<Long, Order>(Order.class);

	public String fid;
	public long date;
	public long dateFrom;
	public long dateTo;
	@ManyToOne
	public Terminal terminal;
	@ManyToOne
	public Cae cae;
	@OneToMany(cascade = CascadeType.ALL, fetch = FetchType.EAGER)
	public Set<OrderClient> clients;
	@OneToMany(mappedBy = "order")
	public Set<ChargeOrder> chargeOrders;
	public byte status;
	@Lob
	@Column(length = 1024)
	public String notes;
	public boolean historified;

	public Order(String uuid, String enterpriseId, String fid, long date, long dateFrom, long dateTo, Terminal terminal, Cae cae, Set<OrderClient> clients,
				 Set<ChargeOrder> chargeOrders, byte status, String notes, boolean historified) {
		this.uuid = uuid;
		this.enterpriseId = enterpriseId;
		this.fid = fid;
		this.date = date;
		this.dateFrom = dateFrom;
		this.dateTo = dateTo;
		this.terminal = terminal;
		this.cae = cae;
		this.clients = clients;
		this.chargeOrders = chargeOrders;
		this.status = status;
		this.notes = notes;
		this.historified = historified;
	}

	public Order(ObjectNode json) throws BadRequestException {
		this.createFromJson(json);
	}

	public static List<Order> findAll() {
		return Order.find.all();
	}

	@Override
	// @formatter:off
	public String toString() {
		return "Order{" +
				"uuid=" + uuid +
				"enterpriseId=" + enterpriseId +
				", fid=" + fid +
 				", date=" + date +
 				", dateFrom=" + dateFrom +
 				", dateTo=" + dateTo +
 				", terminal=" + (terminal != null ? terminal.getId() : "") +
				", cae=" + (cae != null ? cae.getId() : "") +
				", clients=" + (clients != null ? clients.toString() :	0) +
				", status=" + status +
				", chargeOrders=" + (chargeOrders != null ? chargeOrders.size() : 0) +
				", notes='" + notes + '\'' +
				", historified='" + historified + '\'' +
				", fid=" + fid +
				", id=" + id + '}';
	}

	public void byOrder(Order order) {
		this.uuid = order.getUuid();
		this.enterpriseId = order.getEnterpriseId();
//		this.fid = order.getFid();
		this.date = order.getDate();
		this.dateFrom = order.getDateFrom();
		this.dateTo = order.getDateTo();
		this.terminal = order.getTerminal();
		this.cae = order.getCae();
		this.clients = order.getClients();
		this.chargeOrders = order.getChargeOrders();
		this.status = order.getStatus();
		this.notes = order.getNotes();
		this.historified = order.isHistorified();
	}

	public JsonNode[] toJsonString_forPowerBI() {
		List<JsonNode> exportlist = new ArrayList<>();
		int i = 0;
		for (OrderClient client : clients) {
			for (OrderProduct product : client.products) {
				JsonNode json = Json.newObject().put("idpeticion", id.toString() + i++).put("base", cae != null ? cae.getName() : "").put("producto", product.getProduct().getName()).put("cantidad", product.getQuantity()).put("fechaentrega", date);
				exportlist.add(json);
			}
		}
		return exportlist.toArray(new JsonNode[exportlist.size()]);
	}
}



