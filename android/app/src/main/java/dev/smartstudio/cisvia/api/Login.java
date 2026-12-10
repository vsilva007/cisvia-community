package dev.smartstudio.cisvia.api;

import com.google.gson.annotations.Expose;
import com.google.gson.annotations.SerializedName;
import java.io.Serializable;

public class Login implements Serializable {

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

  @SerializedName("surname")
  @Expose
  private String surname;

  @SerializedName("login")
  @Expose
  private String login;

  @SerializedName("role")
  @Expose
  private Role role;

  @SerializedName("id")
  @Expose
  private String id;

  @SerializedName("planningsToApprove")
  @Expose
  private int planningsToApprove;

  @SerializedName("planningsToExecute")
  @Expose
  private int planningsToExecute;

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

  public String getSurname() {
    return surname;
  }

  public void setSurname(String surname) {
    this.surname = surname;
  }

  public String getLogin() {
    return login;
  }

  public void setLogin(String login) {
    this.login = login;
  }

  public Role getRole() {
    return role;
  }

  public void setRole(Role role) {
    this.role = role;
  }

  public String getId() {
    return id;
  }

  public void setId(String id) {
    this.id = id;
  }

  public int getPlanningsToApprove() {
    return planningsToApprove;
  }

  public void setPlanningsToApprove(int planningsToApprove) {
    this.planningsToApprove = planningsToApprove;
  }

  public int getPlanningsToExecute() {
    return planningsToExecute;
  }

  public void setPlanningsToExecute(int planningsToExecute) {
    this.planningsToExecute = planningsToExecute;
  }

  @Override
  public String toString() {
    return "Login{"
        + "created="
        + created
        + ", updated="
        + updated
        + ", fid='"
        + fid
        + '\''
        + ", name='"
        + name
        + '\''
        + ", surname='"
        + surname
        + '\''
        + ", login='"
        + login
        + '\''
        + ", role="
        + role
        + ", id='"
        + id
        + '\''
        + ", planningsToApprove="
        + planningsToApprove
        + ", planningsToExecute="
        + planningsToExecute
        + '}';
  }
}
