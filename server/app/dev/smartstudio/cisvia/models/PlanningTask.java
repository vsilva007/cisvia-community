package dev.smartstudio.cisvia.models;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.databind.node.ObjectNode;
import dev.smartstudio.cisvia.exceptions.BadRequestException;
import io.ebean.Finder;
import lombok.Getter;
import lombok.Setter;

import javax.persistence.*;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Entity
@Getter
@Setter
@Table(name = "cisvia_planning_task")
public class PlanningTask extends BaseModel {
	public static final String SEQ_PREFIX = "PT";
	public static final byte TYPE_LOAD = 1;
	public static final byte TYPE_UNLOAD = 2;
	public static final byte STATUS_NEW = 0;
	public static final byte STATUS_PROGRESS = 1;
	public static final byte STATUS_COMPLETE = 2;
	public static final byte STATUS_INCIDENCE = 3;
	public static final byte STATUS_GENERATED = 9;
	public static Finder<Long, PlanningTask> find = new Finder<Long, PlanningTask>(PlanningTask.class);
	public String fid;
	@ManyToOne
	@JsonIgnore
	public Planning planning;
	public byte type; // carrega o descarrega
	// unload related data
	public String clientName;
	public String locationName;
	// load related data
	public String terminalName;
	public String caeNum;
	public String caeName;
	public String clientCode;
	public String chargeOrderCode;
	public String hoseType;
	public String connectionType;
	// common data
	public String product;
	public double quantity;
	public String address;
	public float latitude;
	public float longitude;
	public long tsPlanned;
	public long tsReal;
	public byte status; // new, progress, end
	@OneToMany(targetEntity = PlanningTaskIncidence.class, cascade = CascadeType.ALL, fetch = FetchType.LAZY)
	@JoinColumn(name = "planning_task_id")
	@JsonIgnore
	public Set<PlanningTaskIncidence> incidences;
	public long priority;
	public UUID orderProductReference;

	public PlanningTask(String fid, Planning planning, byte type, String clientName, String locationName, String terminalName, String caeNum, String caeName, String clientCode, String chargeOrderCode, String hoseType, String connectionType,
			String product, double quantity, String address, float latitude, float longitude, long tsPlanned, long tsReal, byte status, Set<PlanningTaskIncidence> incidences, long priority, UUID orderProductReference) {
		this.fid = fid;
		this.planning = planning;
		this.type = type;
		this.clientName = clientName;
		this.locationName = locationName;
		this.terminalName = terminalName;
		this.caeNum = caeNum;
		this.caeName = caeName;
		this.clientCode = clientCode;
		this.chargeOrderCode = chargeOrderCode;
		this.hoseType = hoseType;
		this.connectionType = connectionType;
		this.product = product;
		this.quantity = quantity;
		this.address = address;
		this.latitude = latitude;
		this.longitude = longitude;
		this.tsPlanned = tsPlanned;
		this.tsReal = tsReal;
		this.status = status;
		this.incidences = incidences;
		this.priority = priority;
		this.orderProductReference = orderProductReference;
	}

	public PlanningTask(ObjectNode json) throws BadRequestException {
		this.createFromJson(json);
	}

	public static List<PlanningTask> findAll() {
		return PlanningTask.find.all();
	}

	public void byPlanningTask(PlanningTask planningTask) {
		this.planning = planningTask.getPlanning();
		this.type = planningTask.getType();
		this.clientName = planningTask.getClientName();
		this.locationName = planningTask.getLocationName();
		this.terminalName = planningTask.getTerminalName();
		this.caeNum = planningTask.getCaeNum();
		this.caeName = planningTask.getCaeName();
		this.clientCode = planningTask.getClientCode();
		this.chargeOrderCode = planningTask.getChargeOrderCode();
		this.hoseType = planningTask.getHoseType();
		this.connectionType = planningTask.getConnectionType();
		this.product = planningTask.getProduct();
		this.quantity = planningTask.getQuantity();
		this.address = planningTask.getAddress();
		this.latitude = planningTask.getLatitude();
		this.longitude = planningTask.getLongitude();
		this.tsPlanned = planningTask.getTsPlanned();
		this.tsReal = planningTask.getTsReal();
		this.status = planningTask.getStatus();
		this.incidences = planningTask.getIncidences();
		this.priority = planningTask.getPriority();
		this.orderProductReference = planningTask.getOrderProductReference();
	}

	@JsonProperty("planningId")
	public UUID getPanningId() {
		if (this.planning == null)
			return null;
		return this.planning.getId();
	}

	@JsonProperty("planningFid")
	public String getPanningFid() {
		if (this.planning == null)
			return null;
		return this.planning.getFid();
	}

	@Override
	// @formatter:off
	public String toString() {
		return "PlanningTask{" +
 				"fid='" + fid + '\'' +
 				", planning=" + planning.getId() +
 				", type=" + type +
				", clientName='" + clientName + '\'' +
				", locationName='" + locationName + '\'' +
				", terminalName='" + terminalName + '\'' +
				", caeNum='" + caeNum + '\'' +
				", caeName='" + caeName + '\'' +
				", clientCode='" + clientCode + '\'' +
				", chargeOrderCode='" + chargeOrderCode + '\'' +
				", hoseType='" + hoseType + '\'' +
				", connectionType='" + connectionType + '\'' +
				", product='" + product + '\'' +
				", quantity=" + quantity +
				", address='" + address + '\'' +
				", latitude=" + latitude +
				", longitude=" + longitude +
				", tsPlanned=" + tsPlanned +
				", tsReal=" + tsReal +
				", status=" + status +
				", incidences="	+ incidences.size() +
				", priority=" + priority +
				", orderProductReference=" + orderProductReference +
				", id=" + id + '}';
	}
}



