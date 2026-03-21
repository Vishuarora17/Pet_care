package com.petcare.petcare_app.repository;

import com.petcare.petcare_app.entity.MedicalReport;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MedicalReportRepository extends JpaRepository<MedicalReport, Long> {
    List<MedicalReport> findByPetId(Long petId);
}