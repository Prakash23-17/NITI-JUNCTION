
package com.niti.backend.model;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Document(collection = "bookings")
@JsonIgnoreProperties(ignoreUnknown = true)
public class Booking {

    @Id
    private String id;

    private String bookingId;

    @JsonAlias("customer_name")
    private String customerName;

    private String mobile;

    @JsonAlias("print_type")
    private String service;

    private String description;

    private double totalAmount;

    @JsonAlias("paid_amount")
    private double advanceAmount;

    private double dueAmount;

    private String status = "PENDING";

    @JsonAlias("date")
    private LocalDateTime bookingDate;

    private LocalDateTime deliveryDate;

    private LocalDateTime createdAt;

    @JsonAlias("media_items")
    private List<MediaItem> items = new ArrayList<>();

    // DIGITAL PRINT DETAILS
    @JsonAlias("digital_size")
    private String digitalSize;

    private String gsm;

    @JsonAlias("quantity")
    private Integer digitalQuantity;

    @JsonAlias("sticker_gumming_qty")
    private Integer stickerGummingQty;

    @JsonAlias("pvc_gumming_qty")
    private Integer pvcGummingQty;

    public Booking() {
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getBookingId() {
        return bookingId;
    }

    public void setBookingId(String bookingId) {
        this.bookingId = bookingId;
    }

    public String getCustomerName() {
        return customerName;
    }

    public void setCustomerName(String customerName) {
        this.customerName = customerName;
    }

    public String getMobile() {
        return mobile;
    }

    public void setMobile(String mobile) {
        this.mobile = mobile;
    }

    public String getService() {
        return service;
    }

    public void setService(String service) {
        this.service = service;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public double getTotalAmount() {
        return totalAmount;
    }

    public void setTotalAmount(double totalAmount) {
        this.totalAmount = totalAmount;
    }

    public double getAdvanceAmount() {
        return advanceAmount;
    }

    public void setAdvanceAmount(double advanceAmount) {
        this.advanceAmount = advanceAmount;
    }

    public double getDueAmount() {
        return dueAmount;
    }

    public void setDueAmount(double dueAmount) {
        this.dueAmount = dueAmount;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public LocalDateTime getBookingDate() {
        return bookingDate;
    }

    public void setBookingDate(LocalDateTime bookingDate) {
        this.bookingDate = bookingDate;
    }

    public LocalDateTime getDeliveryDate() {
        return deliveryDate;
    }

    public void setDeliveryDate(LocalDateTime deliveryDate) {
        this.deliveryDate = deliveryDate;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    @JsonProperty("items")
    public List<MediaItem> getItems() {
        return items;
    }

    @JsonProperty("items")
    public void setItems(List<MediaItem> items) {
        this.items = items != null ? items : new ArrayList<>();
    }

    public String getDigitalSize() {
        return digitalSize;
    }

    public void setDigitalSize(String digitalSize) {
        this.digitalSize = digitalSize;
    }

    public String getGsm() {
        return gsm;
    }

    public void setGsm(String gsm) {
        this.gsm = gsm;
    }

    public Integer getDigitalQuantity() {
        return digitalQuantity;
    }

    public void setDigitalQuantity(Integer digitalQuantity) {
        this.digitalQuantity = digitalQuantity;
    }

    public Integer getStickerGummingQty() {
        return stickerGummingQty;
    }

    public void setStickerGummingQty(Integer stickerGummingQty) {
        this.stickerGummingQty = stickerGummingQty;
    }

    public Integer getPvcGummingQty() {
        return pvcGummingQty;
    }

    public void setPvcGummingQty(Integer pvcGummingQty) {
        this.pvcGummingQty = pvcGummingQty;
    }
}
