package com.niti.backend.repository;


import com.niti.backend.model.Booking;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface BookingRepository extends MongoRepository<Booking, String> {

    Optional<Booking> findByBookingId(String bookingId);

    List<Booking> findByCustomerNameContainingIgnoreCase(String customerName);

    List<Booking> findByMobile(String mobile);

    List<Booking> findByStatus(String status);
}

