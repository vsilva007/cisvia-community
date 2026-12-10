package dev.smartstudio.cisvia.adapters;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonRootName;
import com.fasterxml.jackson.databind.node.ObjectNode;
import dev.smartstudio.cisvia.exceptions.BadRequestException;
import lombok.Getter;
import lombok.Setter;
import dev.smartstudio.cisvia.models.Client;
import dev.smartstudio.cisvia.models.Location;
import dev.smartstudio.cisvia.models.Planning;
import dev.smartstudio.cisvia.models.Product;
import play.Logger;
import dev.smartstudio.cisvia.services.helpers.JsonHelper;

import java.io.IOException;
import java.util.UUID;

@Getter
@Setter
@JsonIgnoreProperties(ignoreUnknown = true)
@JsonRootName("planningTask")
public class PlanningTaskAdapter {
	private UUID id;
	private String fid;
	private Planning planning;
	private byte type; // carrega o descarrega
	private Client client;
	private Location location;
	private Product product;
	private double quantity;

	public PlanningTaskAdapter(ObjectNode json) throws BadRequestException {
		this.createFromJson(json);
	}

	public PlanningTaskAdapter(UUID id, String fid, Planning planning, byte type, Client client, Location location, Product product, double quantity) {
		this.id = id;
		this.fid = fid;
		this.planning = planning;
		this.type = type;
		this.client = client;
		this.location = location;
		this.product = product;
		this.quantity = quantity;
	}

	@Override
	public String toString() {
		return "PlanningTaskAdapter{" +
 				"id=" + id +
 				", fid='" + fid + '\'' +
 				", planning=" + planning +
 				", type=" + type +
 				", client=" + client +
 				", location=" + location +
 				", product=" + product +
 				", quantity=" + quantity + '}';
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

