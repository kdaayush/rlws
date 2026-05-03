package com.irctc.clone.service;

import com.irctc.clone.model.Train;
import com.irctc.clone.repository.TrainRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class TrainService {
    @Autowired
    private TrainRepository trainRepository;

    public List<Train> getAllTrains() {
        return trainRepository.findAll();
    }

    public List<Train> searchTrains(String source, String destination) {
        return trainRepository.findBySourceContainingIgnoreCaseAndDestinationContainingIgnoreCase(source, destination);
    }
    
    public Train saveTrain(Train train) {
        return trainRepository.save(train);
    }
}
