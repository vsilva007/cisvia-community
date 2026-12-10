package dev.smartstudio.cisvia.models;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;

import javax.persistence.Column;
import javax.persistence.MappedSuperclass;

@MappedSuperclass
@JsonIgnoreProperties(ignoreUnknown = true)
public abstract class AXBaseModel extends BaseModel {
	@Column(unique = true, nullable = false)
	public String uuid; // universal identifier from AX
	public String enterpriseId;

	@JsonProperty("uuid")
	public String getUuid() {
		return uuid;
	}

	@JsonIgnore
	public void setUuid(String uuid) {
		this.uuid = uuid;
	}

	@JsonProperty("enterpriseId")
	public String getEnterpriseId() {
		return enterpriseId;
	}

	@JsonIgnore
	public void setEnterpriseId(String enterpriseId) {
		this.enterpriseId = enterpriseId;
	}
}
