package dev.smartstudio.cisvia.models;

import com.fasterxml.jackson.databind.node.ObjectNode;
import dev.smartstudio.cisvia.exceptions.BadRequestException;
import io.ebean.Finder;
import lombok.Getter;
import lombok.Setter;

import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.ManyToOne;
import javax.persistence.Table;
import java.util.List;

@Entity
@Getter
@Setter
@Table(name = "cisvia_cae")
public class Cae extends AXBaseModel {
	public static final String SEQ_PREFIX = "CAE";
	public static Finder<Long, Cae> find = new Finder<Long, Cae>(Cae.class);
	public String fid;
	public String num;
	public String name;

	public Cae(String num, String name, String uuid, String enterpriseId) {
		this(num, name);
		this.uuid = uuid;
		this.enterpriseId = enterpriseId;
	}

	public Cae(String num, String name) {
		this.num = num;
		this.name = name;
	}

	public Cae(ObjectNode json) throws BadRequestException {
		this.createFromJson(json);
	}

	public static List<Cae> findAll() {
		return Cae.find.all();
	}

	@Override
	// @formatter:off
	public String toString() {
		return "Cae{" +
				"num='" + num + '\'' +
				", name='" + name + '\'' +
				", uuid='" + uuid + '\'' +
				", enterpriseId='" + enterpriseId + '\'' +
				", fid=" + fid +
				", id=" + id + '}';
	}

	public void byCae(Cae cae) {
		this.num = cae.getNum();
		this.name = cae.getName();
		this.uuid = cae.getUuid();
		this.enterpriseId = cae.getEnterpriseId();
	}
}



