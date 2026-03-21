package com.petcare.petcare_app.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.petcare.petcare_app.entity.Prescription;
import java.util.List;

public interface PrescriptionRepository
        extends JpaRepository<Prescription, Long> {

    List<Prescription> findByPetId(Long petId);
}