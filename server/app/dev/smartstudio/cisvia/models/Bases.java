package dev.smartstudio.cisvia.models;

import com.fasterxml.jackson.databind.node.ObjectNode;
import dev.smartstudio.cisvia.exceptions.BadRequestException;
import io.ebean.Finder;
import lombok.Getter;
import lombok.Setter;

import javax.persistence.Entity;
import javax.persistence.Table;
import java.util.List;

@Entity
@Getter
@Setter
@Table(name = "cisvia_bases")


//TODO: DELETE CLASS


public class Bases extends BaseModel {
	public static final String SEQ_PREFIX = "BASE";
	public static Finder<Long, Bases> find = new Finder<Long, Bases>(Bases.class);
	public String fid;
	public String name;
	public float latitude;
	public float longitude;

	public Bases(String fid, String name, float latitude, float longitude) {
		this.fid = fid;
		this.name = name;
		this.latitude = latitude;
		this.longitude = longitude;
	}

	public Bases(ObjectNode json) throws BadRequestException {
		this.createFromJson(json);
	}

	public static List<Bases> findAll() {
		return Bases.find.all();
	}

	@Override
	// @formatter:off
	public String toString() {
		return "Bases{" +
 				"fid='" + fid + '\'' +
 				", name='" + name + '\'' +
 				", latitude=" + latitude +
 				", longitude=" + longitude +
 				", id=" + id + '}';
	}

	public void byBases(Bases bases) {
		this.name = bases.getName();
		this.latitude = bases.getLatitude();
		this.longitude = bases.getLongitude();
	}
}



