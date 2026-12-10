package dev.smartstudio.cisvia.models;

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
@Table(name = "cisvia_provider")
public class Provider extends AXBaseModel {
	public static final String SEQ_PREFIX = "PROV";
	public static Finder<Long, Provider> find = new Finder<Long, Provider>(Provider.class);
	public String fid;
	public String name;
	public String providerCode;
	public String clientCode;
	@ManyToMany(mappedBy = "providers", cascade = { CascadeType.PERSIST, CascadeType.MERGE, CascadeType.REMOVE }, fetch = FetchType.EAGER)
	public Set<Terminal> terminals = new HashSet<Terminal>();

	public Provider(String name, String providerCode, String clientCode, Set<Terminal> terminals, String uuid, String enterpriseId) {
		this(name, providerCode, clientCode, terminals);
		this.uuid = uuid;
		this.enterpriseId = enterpriseId;
	}

	public Provider(String name, String providerCode, String clientCode, Set<Terminal> terminals) {
		this.name = name;
		this.providerCode = providerCode;
		this.clientCode = clientCode;
		this.terminals = terminals;
	}

	public Provider(ObjectNode json) throws BadRequestException {
		this.createFromJson(json);
	}

	public static List<Provider> findAll() {
		return Provider.find.all();
	}

	@Override
	// @formatter:off
	public String toString() {
		return "Provider{" +
 				"fid='" + fid + '\'' +
 				", name='" + name + '\'' +
 				", providerCode='" + providerCode + '\'' +
 				", clientCode='" + clientCode + '\'' +
 				", terminals=" + terminals +
 				", uuid=" + uuid +
 				", enterpriseId=" + enterpriseId +
				'}';
	}

	public void byProvider(Provider provider) {
		this.name = provider.getName();
		this.providerCode = provider.getProviderCode();
		this.clientCode = provider.getClientCode();
		this.terminals = provider.getTerminals();
		this.uuid = provider.getUuid();
		this.enterpriseId = provider.getEnterpriseId();
	}
}



