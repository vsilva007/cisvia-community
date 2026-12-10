package dev.smartstudio.cisvia.api;

import com.google.gson.annotations.Expose;
import com.google.gson.annotations.SerializedName;
import java.io.Serializable;
import java.util.List;

public class Client implements Serializable {

  @SerializedName("created")
  @Expose
  private Long created;

  @SerializedName("updated")
  @Expose
  private Long updated;

  @SerializedName("fid")
  @Expose
  private String fid;

  @SerializedName("client")
  @Expose
  private Client_ client;

  @SerializedName("location")
  @Expose
  private Location_ location;

  @SerializedName("products")
  @Expose
  private List<Product> products = null;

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

  public Client_ getClient() {
    return client;
  }

  public void setClient(Client_ client) {
    this.client = client;
  }

  public Location_ getLocation() {
    return location;
  }

  public void setLocation(Location_ location) {
    this.location = location;
  }

  public List<Product> getProducts() {
    return products;
  }

  public void setProducts(List<Product> products) {
    this.products = products;
  }

  public String getId() {
    return id;
  }

  public void setId(String id) {
    this.id = id;
  }
}
