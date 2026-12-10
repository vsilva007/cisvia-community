package dev.smartstudio.cisvia.models;

import com.fasterxml.jackson.databind.node.ObjectNode;
import dev.smartstudio.cisvia.exceptions.BadRequestException;
import io.ebean.Finder;
import lombok.Getter;
import lombok.Setter;

import javax.persistence.*;
import java.util.Arrays;
import java.util.List;
import java.util.Set;

@Entity
@Getter
@Setter
@Table(name = "cisvia_client")
public class Client extends AXBaseModel {
	public static final String SEQ_PREFIX = "CLI";
	public static Finder<Long, Client> find = new Finder<Long, Client>(Client.class);
	public String fid;
	public String name;
	public String type;
	public String clientCode;
	public String cif;
	@OneToMany(targetEntity = Location.class, cascade = CascadeType.ALL, fetch = FetchType.LAZY)
	@JoinColumn(name = "client_id")
	public Set<Location> locations;

	public Client(String name, String type, String clientCode, String cif, Set<Location> locations, String uuid, String enterpriseId) {
		this(name, type, clientCode, cif, locations);
		this.uuid = uuid;
		this.enterpriseId = enterpriseId;
	}

	public Client(String name, String type, String clientCode, String cif, Set<Location> locations) {
		this.name = name;
		this.type = type;
		this.clientCode = clientCode;
		this.cif = cif;
		this.locations = locations;
	}

	public Client(ObjectNode json) throws BadRequestException {
		this.createFromJson(json);
	}

	public static List<Client> findAll() {
		return Client.find.all();
	}

	public void byClient(Client client) {
		this.name = client.getName();
		this.type = client.getType();
		this.clientCode = client.getClientCode();
		this.cif = client.getCif();
		this.locations = client.getLocations();
		this.uuid = client.getUuid();
		this.enterpriseId = client.getEnterpriseId();
	}

	@Override
	// @formatter:off
	public String toString() {
		return "Client{" +
 				"name='" + name + '\'' +
 				", type='" + type + '\'' +
 				", clientCode='" + clientCode + '\'' +
 				", uuid='" + uuid + '\'' +
 				", enterpriseId='" + enterpriseId + '\'' +
 				", cif='" + cif + '\'' +
 				", locations=" + (locations != null ? Arrays.toString(locations.toArray()) : "0") +
 				", fid=" + fid
				+
 				", id=" + id + '}';
	}
}



