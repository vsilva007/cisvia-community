package dev.smartstudio.cisvia.api;

import com.google.gson.annotations.Expose;
import com.google.gson.annotations.SerializedName;
import java.io.Serializable;
import java.util.List;

public class Order implements Serializable {

  @SerializedName("created")
  @Expose
  private Long created;

  @SerializedName("updated")
  @Expose
  private Long updated;

  @SerializedName("fid")
  @Expose
  private String fid;

  @SerializedName("date")
  @Expose
  private Long date;

  @SerializedName("terminal")
  @Expose
  private Terminal terminal;

  @SerializedName("cae")
  @Expose
  private Cae cae;

  @SerializedName("clients")
  @Expose
  private List<Client> clients = null;

  @SerializedName("status")
  @Expose
  private Long status;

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

  public Long getDate() {
    return date;
  }

  public void setDate(Long date) {
    this.date = date;
  }

  public Terminal getTerminal() {
    return terminal;
  }

  public void setTerminal(Terminal terminal) {
    this.terminal = terminal;
  }

  public Cae getCae() {
    return cae;
  }

  public void setCae(Cae cae) {
    this.cae = cae;
  }

  public List<Client> getClients() {
    return clients;
  }

  public void setClients(List<Client> clients) {
    this.clients = clients;
  }

  public Long getStatus() {
    return status;
  }

  public void setStatus(Long status) {
    this.status = status;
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
