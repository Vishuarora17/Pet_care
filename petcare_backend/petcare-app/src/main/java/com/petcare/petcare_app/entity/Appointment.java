package com.petcare.petcare_app.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import java.time.LocalDate;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
public class Appointment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private LocalDate appointmentDate;
    private String appointmentTime;
    private String reason;
    private String dailyRoomName;
    private String dailyRoomUrl;
    private Long meetingCreatedByAdminId;

    @Enumerated(EnumType.STRING)
    private AppointmentMode mode; // ONLINE, OFFLINE

    @ManyToOne
    @JoinColumn(name = "doctor_id")
    @JsonIgnoreProperties({"password", "pets", "prescriptions", "certificatePath"})
    private User doctor;
    private String status; // BOOKED, COMPLETED

    @ManyToOne
    @JoinColumn(name = "pet_id")
    private Pet pet;

    // getters and setters
}
