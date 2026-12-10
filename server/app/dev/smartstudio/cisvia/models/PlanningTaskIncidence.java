package dev.smartstudio.cisvia.models;

import com.fasterxml.jackson.databind.node.ObjectNode;
import dev.smartstudio.cisvia.exceptions.BadRequestException;
import io.ebean.Finder;
import lombok.Getter;
import lombok.Setter;

import javax.persistence.*;
import java.util.List;

@Entity
@Getter
@Setter
@Table(name = "cisvia_planning_task_incidence")
public class PlanningTaskIncidence extends BaseModel {
	public static final String SEQ_PREFIX = "PTI";
	public static Finder<Long, PlanningTaskIncidence> find = new Finder<Long, PlanningTaskIncidence>(PlanningTaskIncidence.class);
	public String fid;
	@Lob
	@Column(length = 1024)
	public String notes;
	@ManyToOne
	public PlanningTask planningTask;

	public PlanningTaskIncidence(String notes, PlanningTask planningTask) {
		this.notes = notes;
		this.planningTask = planningTask;
	}

	public PlanningTaskIncidence(ObjectNode json) throws BadRequestException {
		this.createFromJson(json);
	}

	public static List<PlanningTaskIncidence> findAll() {
		return PlanningTaskIncidence.find.all();
	}

	public void byPlanningTaskIncidence(PlanningTaskIncidence planningTaskIncidence) {
		this.notes = planningTaskIncidence.getNotes();
	}

	@Override
	// @formatter:off
	public String toString() {
		return "PlanningTaskIncidence{" +
 				"fid='" + fid + '\'' +
 				", notes='" + notes + '\'' +
 				", id=" + id + '}';
	}
}



