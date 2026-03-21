package com.petcare.petcare_app.repository;

import com.petcare.petcare_app.entity.Pet;
import org.springframework.data.jpa.repository.JpaRepository;
import com.petcare.petcare_app.entity.Appointment;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.time.LocalDate;

public interface AppointmentRepository extends JpaRepository<Appointment, Long> {

    boolean existsByPetIdAndStatus(Long petId, String status);

    boolean existsByPetIdAndDoctorEmailAndStatus(
            Long petId,
            String email,
            String status
    );
    boolean existsByPetIdAndDoctorEmail(Long petId, String email);
    boolean existsByDoctorIdAndAppointmentDateAndAppointmentTimeAndStatusIn(
            Long doctorId,
            LocalDate appointmentDate,
            String appointmentTime,
            List<String> statuses
    );
    List<Appointment> findByPetOwnerEmail(String email);
    List<Appointment> findByPetId(Long petId);
    List<Appointment> findByDoctorEmail(String email);
    List<Appointment> findByDoctorId(Long doctorId);
    long countByDoctorEmailAndStatus(String email, String status);
    @Query("SELECT DISTINCT a.pet FROM Appointment a WHERE a.doctor.email = :email")
    List<Pet> findDistinctPetsByDoctorEmail(@Param("email") String email);
}
