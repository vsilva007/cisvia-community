package dev.smartstudio.cisvia.api;

import com.google.gson.annotations.Expose;
import com.google.gson.annotations.SerializedName;
import java.io.Serializable;

public class Location_ implements Serializable {

  @SerializedName("created")
  @Expose
  private Long created;

  @SerializedName("updated")
  @Expose
  private Long updated;

  @SerializedName("fid")
  @Expose
  private String fid;

  @SerializedName("name")
  @Expose
  private String name;

  @SerializedName("address")
  @Expose
  private String address;

  @SerializedName("latitude")
  @Expose
  private Double latitude;

  @SerializedName("longitude")
  @Expose
  private Double longitude;

  @SerializedName("contactName")
  @Expose
  private String contactName;

  @SerializedName("contactPhone")
  @Expose
  private String contactPhone;

  @SerializedName("hoseType")
  @Expose
  private String hoseType;

  @SerializedName("connectionType")
  @Expose
  private String connectionType;

  @SerializedName("notes")
  @Expose
  private String notes;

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

  public String getName() {
    return name;
  }

  public void setName(String name) {
    this.name = name;
  }

  public String getAddress() {
    return address;
  }

  public void setAddress(String address) {
    this.address = address;
  }

  public Double getLatitude() {
    return latitude;
  }

  public void setLatitude(Double latitude) {
    this.latitude = latitude;
  }

  public Double getLongitude() {
    return longitude;
  }

  public void setLongitude(Double longitude) {
    this.longitude = longitude;
  }

  public String getContactName() {
    return contactName;
  }

  public void setContactName(String contactName) {
    this.contactName = contactName;
  }

  public String getContactPhone() {
    return contactPhone;
  }

  public void setContactPhone(String contactPhone) {
    this.contactPhone = contactPhone;
  }

  public String getHoseType() {
    return hoseType;
  }

  public void setHoseType(String hoseType) {
    this.hoseType = hoseType;
  }

  public String getConnectionType() {
    return connectionType;
  }

  public void setConnectionType(String connectionType) {
    this.connectionType = connectionType;
  }

  public String getNotes() {
    return notes;
  }

  public void setNotes(String notes) {
    this.notes = notes;
  }

  public String getId() {
    return id;
  }

  public void setId(String id) {
    this.id = id;
  }
}
