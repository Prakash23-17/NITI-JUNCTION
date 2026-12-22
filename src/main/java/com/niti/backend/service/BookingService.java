
package com.niti.backend.service;

import com.niti.backend.model.Booking;
import com.niti.backend.repository.BookingRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class BookingService {

    private final BookingRepository bookingRepository;

    public BookingService(BookingRepository bookingRepository) {
        this.bookingRepository = bookingRepository;
    }

    // CREATE BOOKING
    public Booking createBooking(Booking booking) {

        if (booking == null) {
            throw new IllegalArgumentException("Booking data is required");
        }

        if (booking.getCustomerName() == null ||
                booking.getCustomerName().isBlank()) {
            throw new IllegalArgumentException("Customer name is required");
        }

        validateAmounts(
                booking.getTotalAmount(),
                booking.getAdvanceAmount()
        );

        booking.setBookingId(
                "NJ-" + UUID.randomUUID()
                        .toString()
                        .substring(0, 8)
                        .toUpperCase()
        );

        calculatePayment(booking);

        booking.setStatus(
                booking.getDueAmount() == 0 ? "COMPLETE" : "PENDING"
        );

        if (booking.getBookingDate() == null) {
            booking.setBookingDate(LocalDateTime.now());
        }

        booking.setCreatedAt(LocalDateTime.now());

        return bookingRepository.save(booking);
    }

    // GET ALL BOOKINGS
    public List<Booking> getAllBookings() {
        return bookingRepository.findAll();
    }

    // GET BOOKING BY ID
    public Booking getBookingById(String id) {
        return bookingRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Booking not found"));
    }

    // SEARCH BY CUSTOMER NAME
    public List<Booking> searchByCustomerName(String name) {
        return bookingRepository
                .findByCustomerNameContainingIgnoreCase(name);
    }

    // SEARCH BY MOBILE
    public List<Booking> searchByMobile(String mobile) {
        return bookingRepository.findByMobile(mobile);
    }

    // GET BY STATUS
    public List<Booking> getBookingsByStatus(String status) {
        return bookingRepository.findByStatus(
                status.toUpperCase()
        );
    }

    // UPDATE BOOKING
    public Booking updateBooking(String id, Booking updatedBooking) {

        if (updatedBooking == null) {
            throw new IllegalArgumentException(
                    "Updated booking data is required"
            );
        }

        Booking existing = getBookingById(id);

        if (updatedBooking.getCustomerName() != null &&
                !updatedBooking.getCustomerName().isBlank()) {
            existing.setCustomerName(updatedBooking.getCustomerName());
        }

        if (updatedBooking.getMobile() != null) {
            existing.setMobile(updatedBooking.getMobile());
        }

        if (updatedBooking.getService() != null) {
            existing.setService(updatedBooking.getService());
        }

        if (updatedBooking.getDescription() != null) {
            existing.setDescription(updatedBooking.getDescription());
        }

        if (updatedBooking.getDeliveryDate() != null) {
            existing.setDeliveryDate(updatedBooking.getDeliveryDate());
        }

        if (updatedBooking.getBookingDate() != null) {
            existing.setBookingDate(updatedBooking.getBookingDate());
        }

        if (updatedBooking.getItems() != null) {
            existing.setItems(updatedBooking.getItems());
        }

        if (updatedBooking.getGsm() != null) {
            existing.setGsm(updatedBooking.getGsm());
        }

        if (updatedBooking.getDigitalQuantity() != null) {
            existing.setDigitalQuantity(
                    updatedBooking.getDigitalQuantity()
            );
        }

        if (updatedBooking.getStickerGummingQty() != null) {
            existing.setStickerGummingQty(
                    updatedBooking.getStickerGummingQty()
            );
        }

        if (updatedBooking.getPvcGummingQty() != null) {
            existing.setPvcGummingQty(
                    updatedBooking.getPvcGummingQty()
            );
        }

        existing.setTotalAmount(updatedBooking.getTotalAmount());
        existing.setAdvanceAmount(updatedBooking.getAdvanceAmount());

        validateAmounts(
                existing.getTotalAmount(),
                existing.getAdvanceAmount()
        );

        calculatePayment(existing);

        String requestedStatus = updatedBooking.getStatus();

        if (requestedStatus != null && !requestedStatus.isBlank()) {

            String status = requestedStatus.trim().toUpperCase();

            if (!status.equals("PENDING") &&
                    !status.equals("COMPLETE")) {
                throw new IllegalArgumentException(
                        "Status must be PENDING or COMPLETE"
                );
            }

            existing.setStatus(status);
        }

        return bookingRepository.save(existing);
    }

    // UPDATE ONLY BOOKING STATUS
    public Booking updateBookingStatus(String id, String status) {

        Booking existing = getBookingById(id);

        if (status == null || status.isBlank()) {
            throw new IllegalArgumentException("Status is required");
        }

        String newStatus = status.trim().toUpperCase();

        if (!newStatus.equals("PENDING") &&
                !newStatus.equals("COMPLETE")) {
            throw new IllegalArgumentException(
                    "Status must be PENDING or COMPLETE"
            );
        }

        existing.setStatus(newStatus);

        return bookingRepository.save(existing);
    }

    // DELETE BOOKING
    public void deleteBooking(String id) {
        Booking booking = getBookingById(id);
        bookingRepository.delete(booking);
    }

    // PAYMENT CALCULATION
    private void calculatePayment(Booking booking) {

        double due = booking.getTotalAmount()
                - booking.getAdvanceAmount();

        booking.setDueAmount(due);
    }

    // AMOUNT VALIDATION
    private void validateAmounts(double total, double advance) {

        if (total < 0 || advance < 0 || advance > total) {
            throw new IllegalArgumentException(
                    "Invalid booking amount"
            );
        }
    }
}
