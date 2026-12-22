package com.niti.backend.model;

public class BookingSummary {

    private long totalBookings;
    private long pendingBookings;
    private long completedBookings;
    private double totalRevenue;
    private double pendingAmount;

    public BookingSummary() {
    }

    public BookingSummary(long totalBookings,
                          long pendingBookings,
                          long completedBookings,
                          double totalRevenue,
                          double pendingAmount) {
        this.totalBookings = totalBookings;
        this.pendingBookings = pendingBookings;
        this.completedBookings = completedBookings;
        this.totalRevenue = totalRevenue;
        this.pendingAmount = pendingAmount;
    }

    public long getTotalBookings() {
        return totalBookings;
    }

    public void setTotalBookings(long totalBookings) {
        this.totalBookings = totalBookings;
    }

    public long getPendingBookings() {
        return pendingBookings;
    }

    public void setPendingBookings(long pendingBookings) {
        this.pendingBookings = pendingBookings;
    }

    public long getCompletedBookings() {
        return completedBookings;
    }

    public void setCompletedBookings(long completedBookings) {
        this.completedBookings = completedBookings;
    }

    public double getTotalRevenue() {
        return totalRevenue;
    }

    public void setTotalRevenue(double totalRevenue) {
        this.totalRevenue = totalRevenue;
    }

    public double getPendingAmount() {
        return pendingAmount;
    }

    public void setPendingAmount(double pendingAmount) {
        this.pendingAmount = pendingAmount;
    }
}

