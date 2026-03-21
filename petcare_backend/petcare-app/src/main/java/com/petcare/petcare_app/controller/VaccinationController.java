package com.petcare.petcare_app.controller;

import com.petcare.petcare_app.entity.Pet;
import com.petcare.petcare_app.entity.Vaccination;
import com.petcare.petcare_app.repository.PetRepository;
import com.petcare.petcare_app.repository.VaccinationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/vaccinations")
@RequiredArgsConstructor
public class VaccinationController {

    private final VaccinationRepository vaccinationRepository;
    private final PetRepository petRepository;

    // ✅ Add Vaccination
    @PostMapping("/{petId}")
    public Vaccination addVaccination(
            @PathVariable Long petId,
            @RequestBody Vaccination vaccination) {

        Pet pet = petRepository.findById(petId)
                .orElseThrow(() -> new RuntimeException("Pet not found"));

        vaccination.setPet(pet);

        // If nextDueDate not given → auto set 1 year later
        if (vaccination.getNextDueDate() == null && vaccination.getGivenDate() != null) {
            vaccination.setNextDueDate(
                    vaccination.getGivenDate().plusYears(1)
            );
        }

        return vaccinationRepository.save(vaccination);
    }

    // ✅ Get All Vaccinations of Pet
    @GetMapping("/pet/{petId}")
    public List<Vaccination> getVaccinations(@PathVariable Long petId) {
        return vaccinationRepository.findByPetId(petId);
    }

    // ✅ Update Vaccination
    @PutMapping("/{id}")
    public Vaccination updateVaccination(
            @PathVariable Long id,
            @RequestBody Vaccination updatedVaccination) {

        Vaccination vaccination = vaccinationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Vaccination not found"));

        vaccination.setVaccineName(updatedVaccination.getVaccineName());
        vaccination.setGivenDate(updatedVaccination.getGivenDate());
        vaccination.setNextDueDate(updatedVaccination.getNextDueDate());

        return vaccinationRepository.save(vaccination);
    }

    // ✅ Delete Vaccination
    @DeleteMapping("/{id}")
    public String deleteVaccination(@PathVariable Long id) {

        vaccinationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Vaccination not found"));

        vaccinationRepository.deleteById(id);

        return "Vaccination deleted successfully";
    }
}