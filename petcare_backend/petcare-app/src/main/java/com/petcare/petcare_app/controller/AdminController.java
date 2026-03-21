package com.petcare.petcare_app.controller;

import com.petcare.petcare_app.dto.JitsiRoomResponse;
import com.petcare.petcare_app.entity.Role;
import com.petcare.petcare_app.entity.User;
import com.petcare.petcare_app.entity.Appointment;
import com.petcare.petcare_app.entity.AppointmentMode;
import com.petcare.petcare_app.repository.AppointmentRepository;
import com.petcare.petcare_app.repository.UserRepository;
import com.petcare.petcare_app.service.JitsiMeetingService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.io.IOException;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final UserRepository userRepository;
    private final AppointmentRepository appointmentRepository;
    private final JitsiMeetingService jitsiMeetingService;

    // ========================================
    // ✅ 1. Get All Pending Doctors
    // ========================================
    @GetMapping("/pending-doctors")
    public ResponseEntity<List<User>> getPendingDoctors() {

        List<User> pendingDoctors =
                userRepository.findByRoleAndApproved(Role.DOCTOR, false);

        return ResponseEntity.ok(pendingDoctors);
    }
    @GetMapping("/doctor/{id}/certificate")
    public ResponseEntity<Resource> viewCertificate(@PathVariable Long id) throws IOException {

        User doctor = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Doctor not found"));

        String fileName = doctor.getCertificatePath();

        Path path = Paths.get("uploads/certificates/" + fileName);

        Resource resource = new UrlResource(path.toUri());

        if (!resource.exists()) {
            throw new RuntimeException("Certificate not found");
        }

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + fileName + "\"")
                .body(resource);
    }
    // ========================================
    // ✅ 2. Approve Doctor
    // ========================================
    @PutMapping("/approve-doctor/{id}")
    public ResponseEntity<?> approveDoctor(@PathVariable Long id) {

        User doctor = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Doctor not found"));

        if (doctor.getRole() != Role.DOCTOR) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("User is not a doctor");
        }

        doctor.setApproved(true);
        userRepository.save(doctor);

        return ResponseEntity.ok("Doctor approved successfully");
    }

    // ========================================
    // ✅ 3. Reject Doctor (Optional but Recommended)
    // ========================================
    @PutMapping("/reject-doctor/{id}")
    public ResponseEntity<?> rejectDoctor(@PathVariable Long id) {

        User doctor = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Doctor not found"));

        if (doctor.getRole() != Role.DOCTOR) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("User is not a doctor");
        }

        // Option 1: Delete doctor
        userRepository.delete(doctor);

        // Option 2 (Better): Add status enum instead of delete

        return ResponseEntity.ok("Doctor rejected and removed.");
    }

    // ========================================
    // ✅ 4. Get All Doctors
    // ========================================
    @GetMapping("/all-doctors")
    public ResponseEntity<List<User>> getAllDoctors() {

        List<User> doctors =
                userRepository.findByRole(Role.DOCTOR);

        return ResponseEntity.ok(doctors);
    }

    @GetMapping("/appointments/online")
    public ResponseEntity<List<Appointment>> getOnlineAppointments() {
        List<Appointment> onlineAppointments = appointmentRepository.findAll()
                .stream()
                .filter(appointment -> appointment.getMode() == AppointmentMode.ONLINE)
                .toList();

        return ResponseEntity.ok(onlineAppointments);
    }

    @PostMapping("/appointments/{id}/meeting")
    public ResponseEntity<Appointment> createMeetingForAppointment(
            @PathVariable Long id,
            Authentication authentication
    ) {
        Appointment appointment = appointmentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Appointment not found"));

        if (appointment.getMode() != AppointmentMode.ONLINE) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Jitsi meetings can only be created for online appointments");
        }

        if (appointment.getDailyRoomUrl() == null || appointment.getDailyRoomUrl().isBlank()) {
            JitsiRoomResponse room = jitsiMeetingService.createRoom(appointment.getId());
            appointment.setDailyRoomName(room.name());
            appointment.setDailyRoomUrl(room.url());

            User admin = userRepository.findByEmail(authentication.getName())
                    .orElseThrow(() -> new RuntimeException("Admin not found"));
            appointment.setMeetingCreatedByAdminId(admin.getId());
        }

        appointmentRepository.save(appointment);
        return ResponseEntity.ok(appointment);
    }
}
