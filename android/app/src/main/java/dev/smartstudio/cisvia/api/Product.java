package dev.smartstudio.cisvia.api;

import com.google.gson.annotations.Expose;
import com.google.gson.annotations.SerializedName;
import java.io.Serializable;

public class Product implements Serializable {

  @SerializedName("created")
  @Expose
  private Long created;

  @SerializedName("updated")
  @Expose
  private Long updated;

  @SerializedName("fid")
  @Expose
  private String fid;

  @SerializedName("product")
  @Expose
  private Product_ product;

  @SerializedName("quantity")
  @Expose
  private Double quantity;

  @SerializedName("matched")
  @Expose
  private Boolean matched;

  @SerializedName("matchedQuantity")
  @Expose
  private Double matchedQuantity;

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

  public Product_ getProduct() {
    return product;
  }

  public void setProduct(Product_ product) {
    this.product = product;
  }

  public Double getQuantity() {
    return quantity;
  }

  public void setQuantity(Double quantity) {
    this.quantity = quantity;
  }

  public Boolean getMatched() {
    return matched;
  }

  public void setMatched(Boolean matched) {
    this.matched = matched;
  }

  public Double getMatchedQuantity() {
    return matchedQuantity;
  }

  public void setMatchedQuantity(Double matchedQuantity) {
    this.matchedQuantity = matchedQuantity;
  }

  public String getId() {
    return id;
  }

  public void setId(String id) {
    this.id = id;
  }
}
