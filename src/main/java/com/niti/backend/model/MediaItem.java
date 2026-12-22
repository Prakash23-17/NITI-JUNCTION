
package com.niti.backend.model;

import com.fasterxml.jackson.annotation.JsonAlias;

public class MediaItem {

    private String name;

    @JsonAlias("media_type")
    private String type;

    private String size;

    private Integer quantity;

    private String url;

    private String description;

    public MediaItem() {
    }

    public MediaItem(String name, String type, String size,
                     Integer quantity, String url, String description) {
        this.name = name;
        this.type = type;
        this.size = size;
        this.quantity = quantity;
        this.url = url;
        this.description = description;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public String getSize() {
        return size;
    }

    public void setSize(String size) {
        this.size = size;
    }

    public Integer getQuantity() {
        return quantity;
    }

    public void setQuantity(Integer quantity) {
        this.quantity = quantity;
    }

    public String getUrl() {
        return url;
    }

    public void setUrl(String url) {
        this.url = url;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }
}
