package dev.smartstudio.cisvia.adapters;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonRootName;
import com.fasterxml.jackson.databind.node.ObjectNode;
import dev.smartstudio.cisvia.exceptions.BadRequestException;
import lombok.Getter;
import lombok.Setter;
import play.Logger;
import dev.smartstudio.cisvia.services.helpers.JsonHelper;

import java.io.IOException;
import java.util.UUID;

@Getter
@Setter
@JsonIgnoreProperties(ignoreUnknown = true)
@JsonRootName("task")
public class PlanningTaskQuantities {
	private UUID taskId;
	private double confirmedQuantity;

	public PlanningTaskQuantities(ObjectNode json) throws BadRequestException {
		this.createFromJson(json);
	}

	public PlanningTaskQuantities(UUID taskId, double confirmedQuantity) {
		this.taskId = taskId;
		this.confirmedQuantity = confirmedQuantity;
	}

	@Override
	public String toString() {
		return "PlanningTaskQuantities{" +
 				"taskId=" + taskId +
 				", confirmedQuantity=" + confirmedQuantity + '}';
	}

	public void createFromJson(ObjectNode json) throws BadRequestException {
		try {
			JsonHelper.getMapper().readerForUpdating(this).readValue(json);
		} catch (IOException e) {
			Logger.debug(e.getMessage(), e);
			throw new BadRequestException(e.getMessage());
		}
	}
}
