package com.petcare.petcare_app.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
public class Vaccination {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String vaccineName;

    private LocalDate givenDate;

    private LocalDate nextDueDate;

    @ManyToOne
    @JoinColumn(name = "pet_id")
    private Pet pet;
}