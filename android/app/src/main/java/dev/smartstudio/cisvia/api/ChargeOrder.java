package dev.smartstudio.cisvia.api;

import com.google.gson.annotations.Expose;
import com.google.gson.annotations.SerializedName;
import java.io.Serializable;

public class ChargeOrder implements Serializable {

  @SerializedName("created")
  @Expose
  private Long created;

  @SerializedName("updated")
  @Expose
  private Long updated;

  @SerializedName("fid")
  @Expose
  private String fid;

  @SerializedName("code")
  @Expose
  private String code;

  @SerializedName("expiration")
  @Expose
  private Long expiration;

  @SerializedName("status")
  @Expose
  private Long status;

  @SerializedName("duplicated")
  @Expose
  private Boolean duplicated;

  @SerializedName("notes")
  @Expose
  private String notes;

  @SerializedName("modality")
  @Expose
  private String modality;

  @SerializedName("id")
  @Expose
  private String id;

  public Long getCreated() {
    return created;
  }

  public void setCreated(Long created) {
    this.created = created;
  }

  public Long getUpdated() {
    return updated;
  }

  public void setUpdated(Long updated) {
    this.updated = updated;
  }

  public String getFid() {
    return fid;
  }

  public void setFid(String fid) {
    this.fid = fid;
  }

  public String getCode() {
    return code;
  }

  public void setCode(String code) {
    this.code = code;
  }

  public Long getExpiration() {
    return expiration;
  }

  public void setExpiration(Long expiration) {
    this.expiration = expiration;
  }

  public Long getStatus() {
    return status;
  }

  public void setStatus(Long status) {
    this.status = status;
  }

  public Boolean getDuplicated() {
    return duplicated;
  }

  public void setDuplicated(Boolean duplicated) {
    this.duplicated = duplicated;
  }

  public String getNotes() {
    return notes;
  }

  public void setNotes(String notes) {
    this.notes = notes;
  }

  public String getModality() {
    return modality;
  }

  public void setModality(String modality) {
    this.modality = modality;
  }

  public String getId() {
    return id;
  }

  public void setId(String id) {
    this.id = id;
  }

  @Override
  public String toString() {
    return "ChargeOrder{"
        + "created="
        + created
        + ", updated="
        + updated
        + ", fid='"
        + fid
        + '\''
        + ", code='"
        + code
        + '\''
        + ", expiration="
        + expiration
        + ", status="
        + status
        + ", duplicated="
        + duplicated
        + ", notes='"
        + notes
        + '\''
        + ", modality='"
        + modality
        + '\''
        + ", id='"
        + id
        + '\''
        + '}';
  }
}
