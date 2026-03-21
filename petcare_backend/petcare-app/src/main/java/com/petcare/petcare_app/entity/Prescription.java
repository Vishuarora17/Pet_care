package com.petcare.petcare_app.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Prescription {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String medicineName;
    private boolean morning;
    private boolean afternoon;
    private boolean night;
    private int durationDays;

    @ManyToOne
    @JoinColumn(name = "pet_id")
    @JsonIgnore   // ✅ prevent loop
    private Pet pet;

    @ManyToOne
    @JoinColumn(name = "doctor_id")
    @JsonIgnore   // ✅ prevent loop
    private User doctor;
}