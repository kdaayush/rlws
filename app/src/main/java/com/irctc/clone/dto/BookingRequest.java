package com.irctc.clone.dto;

import lombok.Data;

@Data
public class BookingRequest {
    private Long userId;
    private Long trainId;
}
