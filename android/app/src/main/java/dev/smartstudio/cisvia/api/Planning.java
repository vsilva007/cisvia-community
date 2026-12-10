package dev.smartstudio.cisvia.api;

import androidx.annotation.NonNull;
import com.google.gson.annotations.Expose;
import com.google.gson.annotations.SerializedName;
import java.io.Serializable;
import java.util.List;

public class Planning implements Comparable, Serializable {

  @SerializedName("created")
  @Expose
  private Long created;

  @SerializedName("updated")
  @Expose
  private Long updated;

  @SerializedName("priority")
  @Expose
  private Integer priority;

  @SerializedName("fid")
  @Expose
  private String fid;

  @SerializedName("user")
  @Expose
  private User user;

  @SerializedName("order")
  @Expose
  private Order order;

  @SerializedName("planningTasks")
  @Expose
  private List<PlanningTask> planningTasks = null;

  @SerializedName("notes")
  @Expose
  private String notes;

  @SerializedName("status")
  @Expose
  private Long status;

  @SerializedName("tsStart")
  @Expose
  private Long tsStart;

  @SerializedName("tsEnd")
  @Expose
  private Long tsEnd;

  @SerializedName("id")
  @Expose
  private String id;

  public Planning() {
    // empty constructor
  }

  public Planning(String id) {
    this.id = id;
  }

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

  public Integer getPriority() {
    return priority;
  }

  public void setPriority(Integer priority) {
    this.priority = priority;
  }

  public String getFid() {
    return fid;
  }

  public void setFid(String fid) {
    this.fid = fid;
  }

  public User getUser() {
    return user;
  }

  public void setUser(User user) {
    this.user = user;
  }

  public Order getOrder() {
    return order;
  }

  public void setOrder(Order order) {
    this.order = order;
  }

  public List<PlanningTask> getPlanningTasks() {
    return planningTasks;
  }

  public void setPlanningTasks(List<PlanningTask> planningTasks) {
    this.planningTasks = planningTasks;
  }

  public String getNotes() {
    return notes;
  }

  public void setNotes(String notes) {
    this.notes = notes;
  }

  public Long getStatus() {
    return status;
  }

  public void setStatus(Long status) {
    this.status = status;
  }

  public Long getTsStart() {
    return tsStart;
  }

  public void setTsStart(Long tsStart) {
    this.tsStart = tsStart;
  }

  public Long getTsEnd() {
    return tsEnd;
  }

  public void setTsEnd(Long tsEnd) {
    this.tsEnd = tsEnd;
  }

  public String getId() {
    return id;
  }

  public void setId(String id) {
    this.id = id;
  }

  @Override
  public int compareTo(@NonNull Object o) {
    if (this.getCreated() > ((Planning) o).getCreated()) return 1;
    if (this.getCreated() < ((Planning) o).getCreated()) return -1;
    return 0;
  }

  @Override
  public String toString() {
    return "Planning{"
        + "created="
        + created
        + ", updated="
        + updated
        + ", priority='"
        + priority
        + '\''
        + ", fid='"
        + fid
        + '\''
        + ", user="
        + user
        + ", order="
        + order
        + ", planningTasks="
        + planningTasks
        + ", notes='"
        + notes
        + '\''
        + ", status="
        + status
        + ", tsStart="
        + tsStart
        + ", tsEnd="
        + tsEnd
        + ", id='"
        + id
        + '\''
        + '}';
  }
}
