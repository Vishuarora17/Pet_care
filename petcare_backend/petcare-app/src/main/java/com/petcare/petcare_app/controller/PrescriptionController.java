package com.petcare.petcare_app.controller;

import com.petcare.petcare_app.dto.PrescriptionResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

import com.petcare.petcare_app.entity.*;
import com.petcare.petcare_app.repository.*;

@RestController
@RequestMapping("/api/prescriptions")
@RequiredArgsConstructor
public class PrescriptionController {

    private final PrescriptionRepository prescriptionRepository;
    private final PetRepository petRepository;
    private final UserRepository userRepository;
    private final AppointmentRepository appointmentRepository;

    // 👨‍⚕️ Doctor Adds Prescription
    @PostMapping("/add/{petId}")
    public Prescription addPrescription(
            @PathVariable Long petId,
            @RequestBody Prescription prescription,
            Authentication authentication) {

        String email = authentication.getName();

        // 🔒 Fetch Doctor
        User doctor = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Doctor not found"
                        )
                );

        // 🔒 Ensure doctor role
        if (doctor.getRole() != Role.DOCTOR) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only doctors can write prescriptions"
            );
        }

        // 🔒 Fetch Pet
        Pet pet = petRepository.findById(petId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Pet not found"
                        )
                );

        // 🔒 Check appointment assigned to this doctor
        boolean hasValidAppointment =
                appointmentRepository
                        .existsByPetIdAndDoctorEmailAndStatus(
                                petId,
                                email,
                                "BOOKED"
                        );

        if (!hasValidAppointment) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "No booked appointment assigned to this doctor for this pet"
            );
        }

        // 🔒 Save Prescription
        prescription.setPet(pet);
        prescription.setDoctor(doctor);

        return prescriptionRepository.save(prescription);
    }

    // 👀 Owner or Doctor View Prescriptions
    @GetMapping("/view/pet/{petId}")
    public List<PrescriptionResponse> getPrescriptions(@PathVariable Long petId) {

        List<Prescription> prescriptions = prescriptionRepository.findByPetId(petId);

        return prescriptions.stream()
                .map(p -> new PrescriptionResponse(
                        p.getId(),
                        p.getMedicineName(),
                        p.isMorning(),
                        p.isAfternoon(),
                        p.isNight(),
                        p.getDurationDays(),
                        p.getDoctor() != null ? p.getDoctor().getName() : "Unknown Doctor"
                ))
                .toList();
    }
}