package dev.smartstudio.cisvia.models;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import dev.smartstudio.cisvia.exceptions.BadRequestException;
import io.ebean.Finder;
import lombok.Getter;
import lombok.Setter;
import play.Logger;
import dev.smartstudio.cisvia.services.helpers.JsonHelper;

import javax.persistence.*;
import java.util.*;

@Entity
@Getter
@Setter
@Table(name = "cisvia_location")
public class Location extends BaseModel {
	public static final String SEQ_PREFIX = "LOC";
	public static Finder<Long, Location> find = new Finder<Long, Location>(Location.class);
	public String fid;
	public String name;
	public String address;
	public float latitude;
	public float longitude;
	public String contactName;
	public String contactPhone;
	public String hoseType;
	public String connectionType;
	@Lob
	@Column(length = 1024)
	public String notes;
	@ManyToOne
	@JsonIgnore
	public Client client;
	@ManyToMany(fetch = FetchType.EAGER, cascade = { CascadeType.REFRESH, CascadeType.REMOVE })
	private Set<Bases> basesList;

	public Location(String name, String address, float latitude, float longitude, String contactName, String contactPhone, String hoseType, String connectionType, String notes, Client client) {
		this.name = name;
		this.address = address;
		this.latitude = latitude;
		this.longitude = longitude;
		this.contactName = contactName;
		this.contactPhone = contactPhone;
		this.hoseType = hoseType;
		this.connectionType = connectionType;
		this.notes = notes;
		this.client = client;
	}

	public Location(ObjectNode json) throws BadRequestException {
		this.createFromJson(json);
	}

	public static List<Location> findAll() {
		return Location.find.all();
	}

	@Override
	public void createFromJson(ObjectNode json) throws BadRequestException {
		super.createFromJson(json);
		this.basesList = new HashSet<>();
		List<LinkedHashMap> bases = new ArrayList<>();
		ObjectMapper mapper = new ObjectMapper();
		try {
			JsonHelper.getMapper().readerForUpdating(bases).readValue(json.get("basesList"));
			for (LinkedHashMap map : bases) {
				this.basesList.add(mapper.convertValue(map, Bases.class));
			}
		} catch (Exception e) {
			Logger.debug(e.getMessage(), e);
			throw new BadRequestException(e.getMessage());
		}
	}

	@Override
	// @formatter:off
	public String toString() {
		return "Location{" + "name='" + name + '\'' + ", address='" + address + '\'' + ", latitude=" + latitude + ", longitude=" + longitude + ", contactName='" + contactName + '\'' + ", contactPhone='" + contactPhone + '\'' + ", hoseType='"
				+ hoseType + '\'' + ", connectionType='" + connectionType + '\'' + ", notes='" + notes + '\'' + ", client=" + client + ", basesList=" + (basesList != null ? Arrays.toString(basesList.toArray()) : "0") + ", fid=" + fid + ", id=" + id
				+ '}';
	}

	public void byLocation(Location location) {
		this.name = location.getName();
		this.address = location.getAddress();
		this.latitude = location.getLatitude();
		this.longitude = location.getLongitude();
		this.contactName = location.getContactName();
		this.contactPhone = location.getContactPhone();
		this.hoseType = location.getHoseType();
		this.connectionType = location.getConnectionType();
		this.notes = location.getNotes();
		this.basesList = location.getBasesList();
		//        this.client = location.getClient();
	}
}



