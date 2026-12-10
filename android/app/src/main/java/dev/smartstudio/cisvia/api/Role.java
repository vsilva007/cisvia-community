package dev.smartstudio.cisvia.api;

import com.google.gson.annotations.Expose;
import com.google.gson.annotations.SerializedName;
import java.io.Serializable;
import java.util.List;

public class Role implements Serializable {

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
  private String type;

  @SerializedName("permissions")
  @Expose
  private List<Permission> permissions = null;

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

  public String getType() {
    return type;
  }

  public void setType(String type) {
    this.type = type;
  }

  public List<Permission> getPermissions() {
    return permissions;
  }

  public void setPermissions(List<Permission> permissions) {
    this.permissions = permissions;
  }

  public String getId() {
    return id;
  }

  public void setId(String id) {
    this.id = id;
  }
}
