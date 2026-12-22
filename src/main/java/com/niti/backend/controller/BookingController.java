
package com.niti.backend.controller;

import com.niti.backend.model.Booking;
import com.niti.backend.model.Booking.PaymentEntry;
import com.niti.backend.service.BookingService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    // CREATE BOOKING
    @PostMapping
    public ResponseEntity<Booking> createBooking(
            @RequestBody Booking booking) {

        return ResponseEntity.ok(
                bookingService.createBooking(booking)
        );
    }

    // GET ALL BOOKINGS
    @GetMapping
    public ResponseEntity<List<Booking>> getAllBookings() {

        return ResponseEntity.ok(
                bookingService.getAllBookings()
        );
    }

    // GET BOOKING BY ID
    @GetMapping("/{id}")
    public ResponseEntity<Booking> getBookingById(
            @PathVariable String id) {

        return ResponseEntity.ok(
                bookingService.getBookingById(id)
        );
    }

    // SEARCH BY CUSTOMER NAME
    @GetMapping("/search/name")
    public ResponseEntity<List<Booking>> searchByName(
            @RequestParam String name) {

        return ResponseEntity.ok(
                bookingService.searchByCustomerName(name)
        );
    }

    // SEARCH BY MOBILE
    @GetMapping("/search/mobile")
    public ResponseEntity<List<Booking>> searchByMobile(
            @RequestParam String mobile) {

        return ResponseEntity.ok(
                bookingService.searchByMobile(mobile)
        );
    }

    // FILTER BY STATUS
    @GetMapping("/status/{status}")
    public ResponseEntity<List<Booking>> getByStatus(
            @PathVariable String status) {

        return ResponseEntity.ok(
                bookingService.getBookingsByStatus(status)
        );
    }

    // UPDATE ONLY STATUS
    @PutMapping("/{id}/status")
    public ResponseEntity<Booking> updateBookingStatus(
            @PathVariable String id,
            @RequestParam String status) {

        return ResponseEntity.ok(
                bookingService.updateBookingStatus(id, status)
        );
    }

    // ADD NEW PAYMENT
    @PostMapping("/{id}/payments")
    public ResponseEntity<Booking> addPayment(
            @PathVariable String id,
            @RequestBody PaymentEntry payment) {

        return ResponseEntity.ok(
                bookingService.addPayment(id, payment)
        );
    }

    // DELETE BOOKING
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteBooking(
            @PathVariable String id) {

        bookingService.deleteBooking(id);

        return ResponseEntity.ok(
                "Booking deleted successfully"
        );
    }
}
