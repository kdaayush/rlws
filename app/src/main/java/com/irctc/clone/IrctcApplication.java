package com.irctc.clone;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

import com.irctc.clone.model.Train;
import com.irctc.clone.repository.TrainRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import java.time.LocalDateTime;

@SpringBootApplication
public class IrctcApplication {
    public static void main(String[] args) {
        SpringApplication.run(IrctcApplication.class, args);
    }

    @Bean
    CommandLineRunner initDatabase(TrainRepository repository) {
        return args -> {
            if (repository.count() == 0) {
                repository.save(Train.builder()
                        .trainNumber("12622")
                        .trainName("Tamil Nadu Express")
                        .source("Delhi")
                        .destination("Chennai")
                        .departureTime(LocalDateTime.now().plusDays(1).withHour(22).withMinute(30))
                        .arrivalTime(LocalDateTime.now().plusDays(2).withHour(7).withMinute(15))
                        .totalSeats(500)
                        .availableSeats(450)
                        .price(1250.0)
                        .build());

                repository.save(Train.builder()
                        .trainNumber("22692")
                        .trainName("Rajdhani Express")
                        .source("Delhi")
                        .destination("Bangalore")
                        .departureTime(LocalDateTime.now().plusHours(5))
                        .arrivalTime(LocalDateTime.now().plusDays(1).plusHours(5))
                        .totalSeats(600)
                        .availableSeats(120)
                        .price(3500.0)
                        .build());
                        
                System.out.println("Seed data initialized.");
            }
        };
    }
}
