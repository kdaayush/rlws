package com.irctc.clone.service;

import com.irctc.clone.model.Booking;
import com.irctc.clone.model.Train;
import com.irctc.clone.model.User;
import com.irctc.clone.repository.BookingRepository;
import com.irctc.clone.repository.TrainRepository;
import com.irctc.clone.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class BookingService {
    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private TrainRepository trainRepository;

    @Autowired
    private UserRepository userRepository;

    @Transactional
    public Booking bookTicket(Long userId, Long trainId) {
        Optional<User> userOpt = userRepository.findById(userId);
        Optional<Train> trainOpt = trainRepository.findById(trainId);

        if (userOpt.isPresent() && trainOpt.isPresent()) {
            Train train = trainOpt.get();
            if (train.getAvailableSeats() > 0) {
                train.setAvailableSeats(train.getAvailableSeats() - 1);
                trainRepository.save(train);

                Booking booking = Booking.builder()
                        .user(userOpt.get())
                        .train(train)
                        .bookingTime(LocalDateTime.now())
                        .status("BOOKED")
                        // simple seat allocation
                        .seatNumber("S" + train.getAvailableSeats()) 
                        .build();

                return bookingRepository.save(booking);
            } else {
                throw new RuntimeException("No seats available");
            }
        }
        throw new RuntimeException("User or Train not found");
    }

    public List<Booking> getBookingsByUser(Long userId) {
        return userRepository.findById(userId)
                .map(bookingRepository::findByUser)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    @Transactional
    public Booking cancelTicket(Long bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        if ("CANCELLED".equalsIgnoreCase(booking.getStatus())) {
            throw new RuntimeException("Booking is already cancelled");
        }

        // Mark booking as cancelled
        booking.setStatus("CANCELLED");
        bookingRepository.save(booking);

        // Restore seat to the train
        Train train = booking.getTrain();
        train.setAvailableSeats(train.getAvailableSeats() + 1);
        trainRepository.save(train);

        return booking;
    }
}
