
package com.niti.backend.service;

import com.niti.backend.model.Booking;
import com.niti.backend.model.Booking.PaymentEntry;
import com.niti.backend.repository.BookingRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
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

        if (booking.getPayments() == null) {
            booking.setPayments(new ArrayList<>());
        }

        validateAmounts(
                booking.getTotalAmount(),
                booking.getAdvanceAmount()
        );

        // Validate and calculate initial payment history
        if (!booking.getPayments().isEmpty()) {

            double paymentTotal = 0;

            for (PaymentEntry payment : booking.getPayments()) {
                validatePayment(payment);
                paymentTotal += payment.getAmount();
            }

            if (Math.abs(paymentTotal - booking.getAdvanceAmount()) > 0.01) {
                throw new IllegalArgumentException(
                        "Advance amount must match payment history total"
                );
            }
        }

        booking.setBookingId(
                "NJ-" + UUID.randomUUID()
                        .toString()
                        .substring(0, 8)
                        .toUpperCase()
        );

        calculatePayment(booking);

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

        if (updatedBooking.getDigitalSize() != null) {
            existing.setDigitalSize(updatedBooking.getDigitalSize());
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

        if (updatedBooking.getTotalAmount() < 0) {
            throw new IllegalArgumentException(
                    "Total amount cannot be negative"
            );
        }

        existing.setTotalAmount(updatedBooking.getTotalAmount());

        // Do not overwrite payment history or paid amount while editing.
        validateAmounts(
                existing.getTotalAmount(),
                existing.getAdvanceAmount()
        );

        calculatePayment(existing);

        return bookingRepository.save(existing);
    }

    // ADD NEW PAYMENT / RECEIVE PENDING PAYMENT
    public Booking addPayment(String id, PaymentEntry payment) {

        Booking existing = getBookingById(id);

        validatePayment(payment);

        double newPaidAmount =
                existing.getAdvanceAmount() + payment.getAmount();

        if (newPaidAmount > existing.getTotalAmount() + 0.01) {
            throw new IllegalArgumentException(
                    "Payment amount cannot be greater than pending amount"
            );
        }

        if (existing.getPayments() == null) {
            existing.setPayments(new ArrayList<>());
        }

        if (payment.getPaymentDate() == null) {
            payment.setPaymentDate(LocalDateTime.now());
        }

        // Store payment history
        existing.getPayments().add(payment);

        // Update total paid amount
        existing.setAdvanceAmount(newPaidAmount);

        // Automatically calculate due and status
        calculatePayment(existing);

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

    // PAYMENT VALIDATION
    private void validatePayment(PaymentEntry payment) {

        if (payment == null) {
            throw new IllegalArgumentException("Payment details are required");
        }

        if (!Double.isFinite(payment.getAmount()) ||
                payment.getAmount() <= 0) {
            throw new IllegalArgumentException(
                    "Payment amount must be greater than zero"
            );
        }

        if (payment.getPaymentMode() == null ||
                payment.getPaymentMode().isBlank()) {
            throw new IllegalArgumentException("Payment mode is required");
        }

        String mode = payment.getPaymentMode().trim().toUpperCase();

        if (!mode.equals("CASH") && !mode.equals("ONLINE")) {
            throw new IllegalArgumentException(
                    "Payment mode must be CASH or ONLINE"
            );
        }

        payment.setPaymentMode(mode);

        if (mode.equals("ONLINE")) {

            if (payment.getUtrNumber() == null ||
                    payment.getUtrNumber().isBlank()) {
                throw new IllegalArgumentException(
                        "UTR number is required for online payment"
                );
            }

            payment.setUtrNumber(payment.getUtrNumber().trim());

        } else {
            payment.setUtrNumber(null);
        }

        if (payment.getPaymentDate() == null) {
            payment.setPaymentDate(LocalDateTime.now());
        }
    }

    // PAYMENT CALCULATION
    private void calculatePayment(Booking booking) {

        double due = booking.getTotalAmount()
                - booking.getAdvanceAmount();

        if (due < 0 && due > -0.01) {
            due = 0;
        }

        booking.setDueAmount(Math.max(0, due));

        booking.setStatus(
                booking.getDueAmount() <= 0.01
                        ? "COMPLETE"
                        : "PENDING"
        );
    }

    // AMOUNT VALIDATION
    private void validateAmounts(double total, double advance) {

        if (!Double.isFinite(total) ||
                !Double.isFinite(advance) ||
                total < 0 ||
                advance < 0 ||
                advance > total + 0.01) {
            throw new IllegalArgumentException(
                    "Invalid booking amount"
            );
        }
    }
}
