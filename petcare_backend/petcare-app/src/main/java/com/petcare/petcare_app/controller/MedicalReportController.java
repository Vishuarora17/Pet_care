package com.petcare.petcare_app.controller;

import com.petcare.petcare_app.entity.MedicalReport;
import com.petcare.petcare_app.entity.Pet;
import com.petcare.petcare_app.repository.MedicalReportRepository;
import com.petcare.petcare_app.repository.PetRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

    @RestController
    @RequestMapping("/api/medical-reports")
    @RequiredArgsConstructor
    public class MedicalReportController {

        private final MedicalReportRepository repository;
        private final PetRepository petRepository;

        @PostMapping("/{petId}")
        public MedicalReport addReport(
                @PathVariable Long petId,
                @RequestBody MedicalReport report) {

            Pet pet = petRepository.findById(petId)
                    .orElseThrow(() -> new RuntimeException("Pet not found"));

            report.setPet(pet);
            report.setVisitDate(LocalDate.now());

            return repository.save(report);
        }

        @GetMapping("/pet/{petId}")
        public List<MedicalReport> getReports(@PathVariable Long petId) {
            return repository.findByPetId(petId);
        }
    }
