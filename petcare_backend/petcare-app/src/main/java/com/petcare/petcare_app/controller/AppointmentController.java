package com.petcare.petcare_app.controller;

import com.petcare.petcare_app.dto.MeetingJoinResponse;
import com.petcare.petcare_app.service.JitsiMeetingService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.time.DayOfWeek;
import java.util.List;

import com.petcare.petcare_app.entity.*;
import com.petcare.petcare_app.repository.*;

@RestController
@RequestMapping("/api/appointments")
@RequiredArgsConstructor
public class AppointmentController {
    private static final List<String> ACTIVE_APPOINTMENT_STATUSES = List.of("BOOKED", "RESCHEDULED");

    private final AppointmentRepository appointmentRepository;
    private final PetRepository petRepository;
    private final UserRepository userRepository;
    private final JitsiMeetingService jitsiMeetingService;

    // 🐾 Owner books appointment and selects doctor
    @PostMapping("/{petId}/{doctorId}")
    public Appointment bookAppointment(
            @PathVariable Long petId,
            @PathVariable Long doctorId,
            @RequestBody Appointment appointment,
            Authentication authentication) {

        User owner = getAuthenticatedUser(authentication);

        if (owner.getRole() != Role.OWNER) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only pet owners can book appointments");
        }

        Pet pet = petRepository.findById(petId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Pet not found"));

        if (!pet.getOwner().getId().equals(owner.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only book appointments for your own pets");
        }

        User doctor = userRepository.findById(doctorId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Doctor not found"));

        if (doctor.getRole() != Role.DOCTOR) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Selected user is not a doctor");
        }

        if (!Boolean.TRUE.equals(doctor.getApproved())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Selected doctor is not approved");
        }

        validateAppointmentSlot(doctor.getId(), appointment.getAppointmentDate(), appointment.getAppointmentTime(), null);

        appointment.setPet(pet);
        appointment.setDoctor(doctor);
        appointment.setStatus("BOOKED");

        // Default to offline if mode is not provided
        if (appointment.getMode() == null) {
            appointment.setMode(AppointmentMode.OFFLINE);
        }

        return appointmentRepository.save(appointment);
    }

    // View appointments of pet
    @GetMapping("/pet/{petId}")
    public List<Appointment> getAppointments(@PathVariable Long petId, Authentication authentication) {
        User user = getAuthenticatedUser(authentication);

        if (user.getRole() == Role.OWNER) {
            Pet pet = petRepository.findById(petId)
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Pet not found"));

            if (!pet.getOwner().getId().equals(user.getId())) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only view your own pet appointments");
            }
        } else if (user.getRole() == Role.DOCTOR) {
            if (!appointmentRepository.existsByPetIdAndDoctorEmail(petId, user.getEmail())) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only view appointments for assigned pets");
            }
        } else {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Invalid role");
        }

        return appointmentRepository.findByPetId(petId);
    }
    @GetMapping("/doctor")
    public List<Appointment> getDoctorAppointments(Authentication authentication) {
        String email = getAuthenticatedUser(authentication).getEmail();
        return appointmentRepository.findByDoctorEmail(email);
    }
    @GetMapping("/doctor/{doctorId}")
    public List<Appointment> getDoctorAppointmentsByDoctorId(@PathVariable Long doctorId) {
        return appointmentRepository.findByDoctorId(doctorId);
    }
    @GetMapping
    public List<Appointment> getOwnerAppointments(Authentication authentication) {
        String email = getAuthenticatedUser(authentication).getEmail();
        return appointmentRepository.findByPetOwnerEmail(email);
    }
    @GetMapping("/{id}/meeting/join")
    public MeetingJoinResponse getJoinMeetingLink(
            @PathVariable Long id,
            Authentication authentication
    ) {
        Appointment appointment = appointmentRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Appointment not found"));

        User user = getAuthenticatedUser(authentication);

        boolean isOwner = appointment.getPet().getOwner().getId().equals(user.getId());
        boolean isDoctor = appointment.getDoctor().getId().equals(user.getId());

        if (!isOwner && !isDoctor) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only the assigned owner or doctor can join this meeting");
        }

        if (appointment.getMode() != AppointmentMode.ONLINE) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "This appointment is not an online appointment");
        }

        if (appointment.getDailyRoomName() == null || appointment.getDailyRoomUrl() == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Meeting link has not been created yet");
        }

        if (!ACTIVE_APPOINTMENT_STATUSES.contains(appointment.getStatus())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Meeting can only be joined for active appointments");
        }

        return new MeetingJoinResponse(
                appointment.getDailyRoomName(),
                appointment.getDailyRoomUrl(),
                jitsiMeetingService.buildJoinUrl(appointment.getDailyRoomName(), user.getName())
        );
    }
    @PatchMapping("/owner/{id}/cancel")
    public Appointment cancelAppointment(
            @PathVariable Long id,
            Authentication authentication) {

        Appointment appointment = appointmentRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Appointment not found"));

        String email = getAuthenticatedUser(authentication).getEmail();

        // Security: Only owner can cancel
        if (!appointment.getPet().getOwner().getEmail().equals(email)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Unauthorized to cancel this appointment");
        }

        appointment.setStatus("CANCELLED");

        return appointmentRepository.save(appointment);
    }
    @PatchMapping("/doctor/{id}/cancel")
    public Appointment doctorCancelAppointment(
            @PathVariable Long id,
            Authentication authentication) {

        String email = getAuthenticatedUser(authentication).getEmail();

        User loggedDoctor = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Doctor not found"));

        Appointment appointment = appointmentRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Appointment not found"));

        if (!appointment.getDoctor().getId().equals(loggedDoctor.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Unauthorized");
        }

        appointment.setStatus("CANCELLED");

        return appointmentRepository.save(appointment);
    }
    @PatchMapping("/doctor/{id}/reschedule")
    public Appointment rescheduleAppointment(
            @PathVariable Long id,
            @RequestBody Appointment updatedAppointment,
            Authentication authentication) {

        Appointment appointment = appointmentRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Appointment not found"));

        String email = getAuthenticatedUser(authentication).getEmail();

        if (!appointment.getDoctor().getEmail().equals(email)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Unauthorized");
        }

        validateAppointmentSlot(
                appointment.getDoctor().getId(),
                updatedAppointment.getAppointmentDate(),
                updatedAppointment.getAppointmentTime(),
                appointment.getId()
        );

        appointment.setAppointmentDate(updatedAppointment.getAppointmentDate());
        appointment.setAppointmentTime(updatedAppointment.getAppointmentTime());

        // 🔥 Mark as RESCHEDULED
        appointment.setStatus("RESCHEDULED");

        return appointmentRepository.save(appointment);
    }
    @GetMapping("/doctor/treated-count")
    public long getTreatedCount(Authentication authentication) {

        String email = getAuthenticatedUser(authentication).getEmail();

        return appointmentRepository
                .countByDoctorEmailAndStatus(email, "COMPLETED");
    }
    @PatchMapping("/doctor/{id}/complete")
    public Appointment completeAppointment(
            @PathVariable Long id,
            Authentication authentication) {

        Appointment appointment = appointmentRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Appointment not found"));

        String email = getAuthenticatedUser(authentication).getEmail();

        // Only assigned doctor can complete
        if (!appointment.getDoctor().getEmail().equals(email)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Unauthorized");
        }

        if (!appointment.getStatus().equals("BOOKED")
                && !appointment.getStatus().equals("RESCHEDULED")) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only BOOKED or RESCHEDULED appointments can be completed"
            );
        }

        appointment.setStatus("COMPLETED");
        System.out.println("Complete endpoint called for ID: " + id);
        return appointmentRepository.save(appointment);
    }

    private User getAuthenticatedUser(Authentication authentication) {
        if (authentication == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }

        return userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));
    }

    private void validateAppointmentSlot(
            Long doctorId,
            java.time.LocalDate appointmentDate,
            String appointmentTime,
            Long excludeAppointmentId
    ) {
        if (appointmentDate == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Appointment date is required");
        }

        if (appointmentTime == null || appointmentTime.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Appointment time is required");
        }

        DayOfWeek dayOfWeek = appointmentDate.getDayOfWeek();
        if (dayOfWeek == DayOfWeek.SATURDAY || dayOfWeek == DayOfWeek.SUNDAY) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Appointments are not available on Saturday or Sunday");
        }

        boolean slotBooked = appointmentRepository
                .findByDoctorId(doctorId)
                .stream()
                .anyMatch(existing ->
                        ACTIVE_APPOINTMENT_STATUSES.contains(existing.getStatus()) &&
                        appointmentDate.equals(existing.getAppointmentDate()) &&
                        appointmentTime.equals(existing.getAppointmentTime()) &&
                        (excludeAppointmentId == null || !excludeAppointmentId.equals(existing.getId()))
                );

        if (slotBooked) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This time slot is already booked for that day");
        }
    }
}
