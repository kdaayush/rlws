package com.irctc.clone.controller;

import com.irctc.clone.dto.BookingRequest;
import com.irctc.clone.model.Booking;
import com.irctc.clone.service.BookingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bookings")
@CrossOrigin(origins = "*")
public class BookingController {

    @Autowired
    private BookingService bookingService;

    @PostMapping("/book")
    public ResponseEntity<?> bookTicket(@RequestBody BookingRequest request) {
        try {
            if (request.getUserId() == null || request.getTrainId() == null) {
                return ResponseEntity.badRequest().body("userId and trainId are required");
            }
            Booking booking = bookingService.bookTicket(request.getUserId(), request.getTrainId());
            return ResponseEntity.ok(booking);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Booking>> getUserBookings(@PathVariable Long userId) {
        try {
            return ResponseEntity.ok(bookingService.getBookingsByUser(userId));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @PutMapping("/cancel/{bookingId}")
    public ResponseEntity<?> cancelTicket(@PathVariable Long bookingId) {
        try {
            Booking cancelled = bookingService.cancelTicket(bookingId);
            return ResponseEntity.ok(cancelled);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}
