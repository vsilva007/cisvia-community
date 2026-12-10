package dev.smartstudio.cisvia.models;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.databind.node.ObjectNode;
import dev.smartstudio.cisvia.exceptions.BadRequestException;
import io.ebean.Finder;
import lombok.Getter;
import lombok.Setter;

import javax.persistence.*;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Entity
@Getter
@Setter
@Table(name = "cisvia_planning")
public class Planning extends BaseModel {
	public static final String SEQ_PREFIX = "P";
	public static final byte STATUS_NEW = 0;
	public static final byte STATUS_SENT = 1;
	public static final byte STATUS_DONE = 2;
	public static final byte STATUS_PROGRESS = 3;
	public static final byte STATUS_INCIDENCE = 4;
	public static final byte STATUS_COMPLETED = 5;
	public static final byte STATUS_ACCEPTED = 6;
	public static final byte STATUS_CONSTRUCTION = -1;
	public static Finder<Long, Planning> find = new Finder<Long, Planning>(Planning.class);
	public String fid;
	@ManyToOne(optional = false)
	@JsonIgnoreProperties({ "role", "basesList", "lastLogin", "loginCount" })
	public User user;
	@OneToOne(optional = false)
	@JsonIgnoreProperties({ "cae", "terminal" })
	public Order order;
	@OneToMany(cascade = CascadeType.ALL, mappedBy = "planning", fetch = FetchType.EAGER)
	public Set<PlanningTask> planningTasks;
	public String notes;
	public byte status;
	public long tsStart;
	public long tsEnd;
	public boolean historified;
	public int priority;

	public Planning(User user, Order order, Set<PlanningTask> planningTasks, String notes, byte status, long tsStart, long tsEnd, boolean historified, int priority) {
		this.user = user;
		this.order = order;
		this.planningTasks = planningTasks;
		this.notes = notes;
		this.status = status;
		this.tsStart = tsStart;
		this.tsEnd = tsEnd;
		this.historified = historified;
		this.priority = priority;
	}

	public Planning(ObjectNode json) throws BadRequestException {
		this.createFromJson(json);
	}

	public static List<Planning> findAll() {
		return Planning.find.all();
	}

	public void byPlanning(Planning planning) {
		this.user = planning.getUser();
		this.order = planning.getOrder();
		this.planningTasks = new HashSet<>();
		this.notes = planning.getNotes();
		this.status = planning.getStatus();
		this.tsStart = planning.getTsStart();
		this.tsEnd = planning.getTsEnd();
		this.historified = planning.isHistorified();
		this.priority = planning.getPriority();
	}

	@Override
	// @formatter:off
	public String toString() {
		return "Planning{" +
 				"user=" + user +
 				", order=" + order.getId() +
 				", planningTasks=" + (planningTasks != null ? planningTasks.size() : 0) +
				", notes='" + notes + '\'' +
				", status=" + status +
				", tsStart=" + tsStart +
				", tsEnd=" + tsEnd +
				", historified=" + historified +
				", priority=" + priority +
				", fid=" + fid +
				", id=" + id + '}';
	}
}



