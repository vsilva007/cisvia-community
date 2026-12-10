package dev.smartstudio.cisvia.api;

import com.google.gson.annotations.Expose;
import com.google.gson.annotations.SerializedName;
import java.io.Serializable;
import java.util.List;

public class PlanningTask implements Serializable {

  @SerializedName("created")
  @Expose
  private Long created;

  @SerializedName("updated")
  @Expose
  private Long updated;

  @SerializedName("fid")
  @Expose
  private String fid;

  @SerializedName("type")
  @Expose
  private Long type;

  @SerializedName("clientName")
  @Expose
  private String clientName;

  @SerializedName("locationName")
  @Expose
  private String locationName;

  @SerializedName("terminalName")
  @Expose
  private String terminalName;

  @SerializedName("caeNum")
  @Expose
  private String caeNum;

  @SerializedName("caeName")
  @Expose
  private String caeName;

  @SerializedName("clientCode")
  @Expose
  private String clientCode;

  @SerializedName("chargeOrderCode")
  @Expose
  private String chargeOrderCode;

  @SerializedName("hoseType")
  @Expose
  private String hoseType;

  @SerializedName("connectionType")
  @Expose
  private String connectionType;

  @SerializedName("product")
  @Expose
  private String product;

  @SerializedName("quantity")
  @Expose
  private Double quantity;

  @SerializedName("address")
  @Expose
  private String address;

  @SerializedName("latitude")
  @Expose
  private Double latitude;

  @SerializedName("longitude")
  @Expose
  private Double longitude;

  @SerializedName("tsPlanned")
  @Expose
  private Long tsPlanned;

  @SerializedName("tsReal")
  @Expose
  private Long tsReal;

  @SerializedName("status")
  @Expose
  private Long status;

  @SerializedName("incidences")
  @Expose
  private List<Object> incidences = null;

  @SerializedName("id")
  @Expose
  private String id;

  @SerializedName("priority")
  @Expose
  private Long priority;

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

  public Long getType() {
    return type;
  }

  public void setType(Long type) {
    this.type = type;
  }

  public String getProduct() {
    return product;
  }

  public void setProduct(String product) {
    this.product = product;
  }

  public Double getQuantity() {
    return quantity;
  }

  public void setQuantity(Double quantity) {
    this.quantity = quantity;
  }

  public String getClientName() {
    return clientName;
  }

  public void setClientName(String clientName) {
    this.clientName = clientName;
  }

  public String getLocationName() {
    return locationName;
  }

  public void setLocationName(String locationName) {
    this.locationName = locationName;
  }

  public String getTerminalName() {
    return terminalName;
  }

  public void setTerminalName(String terminalName) {
    this.terminalName = terminalName;
  }

  public String getCaeNum() {
    return caeNum;
  }

  public void setCaeNum(String caeNum) {
    this.caeNum = caeNum;
  }

  public String getCaeName() {
    return caeName;
  }

  public void setCaeName(String caeName) {
    this.caeName = caeName;
  }

  public String getChargeOrderCode() {
    return chargeOrderCode;
  }

  public void setChargeOrderCode(String chargeOrderCode) {
    this.chargeOrderCode = chargeOrderCode;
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

  public Long getTsPlanned() {
    return tsPlanned;
  }

  public void setTsPlanned(Long tsPlanned) {
    this.tsPlanned = tsPlanned;
  }

  public Long getTsReal() {
    return tsReal;
  }

  public void setTsReal(Long tsReal) {
    this.tsReal = tsReal;
  }

  public Long getStatus() {
    return status;
  }

  public void setStatus(Long status) {
    this.status = status;
  }

  public List<Object> getIncidences() {
    return incidences;
  }

  public void setIncidences(List<Object> incidences) {
    this.incidences = incidences;
  }

  public String getId() {
    return id;
  }

  public void setId(String id) {
    this.id = id;
  }

  public String getClientCode() {
    return clientCode;
  }

  public void setClientCode(String clientCode) {
    this.clientCode = clientCode;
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

  public Long getPriority() {
    return priority;
  }

  public void setPriority(Long priority) {
    this.priority = priority;
  }
}
