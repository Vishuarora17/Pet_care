package com.petcare.petcare_app.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class PrescriptionResponse {

    private Long id;
    private String medicineName;
    private boolean morning;
    private boolean afternoon;
    private boolean night;
    private int durationDays;
    private String doctorName;

}