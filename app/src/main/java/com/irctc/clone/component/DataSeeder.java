package com.irctc.clone.component;

import com.irctc.clone.model.Train;
import com.irctc.clone.repository.TrainRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.Arrays;

@Component
public class DataSeeder implements CommandLineRunner {

    @Autowired
    private TrainRepository trainRepository;

    @Override
    public void run(String... args) throws Exception {
        if (trainRepository.count() == 0) {
            System.out.println("No trains found in database. Seeding initial data...");
            
            Train expressTrain = Train.builder()
                    .trainName("Rajdhani Express")
                    .trainNumber("12951")
                    .source("MUMBAI")
                    .destination("DELHI")
                    .departureTime(LocalDateTime.now().plusDays(1).withHour(17).withMinute(0))
                    .arrivalTime(LocalDateTime.now().plusDays(2).withHour(8).withMinute(30))
                    .totalSeats(100)
                    .availableSeats(100)
                    .price(2500.0)
                    .build();

            Train passengerTrain = Train.builder()
                    .trainName("Shatabdi Express")
                    .trainNumber("12009")
                    .source("MUMBAI")
                    .destination("AHMEDABAD")
                    .departureTime(LocalDateTime.now().plusDays(1).withHour(6).withMinute(20))
                    .arrivalTime(LocalDateTime.now().plusDays(1).withHour(12).withMinute(45))
                    .totalSeats(50)
                    .availableSeats(50)
                    .price(1200.0)
                    .build();

            trainRepository.saveAll(Arrays.asList(expressTrain, passengerTrain));
            System.out.println("Train data seeded successfully.");
        }
    }
}
