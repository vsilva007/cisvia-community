package dev.smartstudio.cisvia.models;

import com.fasterxml.jackson.annotation.JsonIgnore;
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
@Table(name = "cisvia_terminal")
public class Terminal extends AXBaseModel {
	public static final String SEQ_PREFIX = "TERM";
	public static Finder<Long, Terminal> find = new Finder<Long, Terminal>(Terminal.class);
	public String fid;
	public String name;
	public String address;
	public float latitude;
	public float longitude;
	public boolean propagateClientCode;
	@ManyToMany(cascade = { CascadeType.PERSIST, CascadeType.MERGE, CascadeType.REMOVE })
	@JsonIgnore
	public Set<Provider> providers;

	public Terminal(String name, String address, float latitude, float longitude, boolean propagateClientCode, Set<Provider> providers, String uuid, String enterpriseId) {
		this(name, address, latitude, longitude, propagateClientCode, providers);
		this.uuid = uuid;
		this.enterpriseId = enterpriseId;
	}

	public Terminal(String name, String address, float latitude, float longitude, boolean propagateClientCode, Set<Provider> providers) {
		this.name = name;
		this.address = address;
		this.latitude = latitude;
		this.longitude = longitude;
		this.propagateClientCode = propagateClientCode;
		this.providers = providers;
	}

	public Terminal(ObjectNode json) throws BadRequestException {
		this.createFromJson(json);
	}

	public static List<Terminal> findAll() {
		return Terminal.find.all();
	}

	@Override
	//	@formatter:off
	// @formatter:off
	public String toString() {
		return "Terminal{" +
				"name='" + name + '\'' +
				", address='" + address + '\'' +
				", latitude=" + latitude +
				", longitude=" + longitude +
				", propagateClientCode=" + propagateClientCode +
				", providers=" + providers +
				", uuid=" + uuid +
				", enterpriseId=" + enterpriseId +
				", fid=" + fid +
				", id=" + id
				+ '}';
	}

	public void byTerminal(Terminal terminal) {
		this.name = terminal.getName();
		this.address = terminal.getAddress();
		this.latitude = terminal.getLatitude();
		this.longitude = terminal.getLongitude();
		this.propagateClientCode = terminal.isPropagateClientCode();
		this.providers = terminal.getProviders();
		this.uuid = terminal.getUuid();
		this.enterpriseId = terminal.getEnterpriseId();
	}
}



