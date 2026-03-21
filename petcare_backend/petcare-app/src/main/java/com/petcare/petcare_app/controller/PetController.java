package com.petcare.petcare_app.controller;

import com.petcare.petcare_app.entity.Pet;
import com.petcare.petcare_app.entity.User;
import com.petcare.petcare_app.repository.UserRepository;
import com.petcare.petcare_app.service.PetService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/pets")
@RequiredArgsConstructor
public class PetController {

    private final PetService petService;
    private final UserRepository userRepository;

    // =========================
    // 🐾 Add Pet (Owner Only)
    // =========================
    @PostMapping
    @PreAuthorize("hasRole('OWNER')")
    public Pet addPet(@RequestBody Pet pet,
                      Authentication authentication) {

        if (authentication == null) {
            throw new RuntimeException("Unauthorized");
        }

        String email = authentication.getName();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        return petService.addPet(pet, user);
    }

    // =========================
    // 🐾 Get Pets
    // OWNER → own pets
    // DOCTOR → pets from appointments
    // =========================
    @GetMapping
    @PreAuthorize("hasAnyRole('OWNER','DOCTOR')")
    public List<Pet> getPets(Authentication authentication) {

        if (authentication == null) {
            throw new RuntimeException("Unauthorized");
        }

        String email = authentication.getName();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        // OWNER → only their pets
        if (user.getRole().name().equals("OWNER")) {
            return petService.getPetsByOwnerEmail(email);
        }

        // DOCTOR → pets from appointments
        if (user.getRole().name().equals("DOCTOR")) {
            return petService.getPetsForDoctor(email);
        }

        throw new RuntimeException("Invalid role");
    }

    // =========================
    // 🐾 Get Single Pet
    // OWNER → only own pet
    // DOCTOR → allowed (used for medical records)
    // =========================
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('OWNER','DOCTOR')")
    public Pet getPet(@PathVariable Long id,
                      Authentication authentication) {

        if (authentication == null) {
            throw new RuntimeException("Unauthorized");
        }

        String email = authentication.getName();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        // OWNER → must own pet
        if (user.getRole().name().equals("OWNER")) {
            return petService.getPetByIdAndOwner(id, email);
        }

        // DOCTOR → can view pet
        if (user.getRole().name().equals("DOCTOR")) {
            return petService.getPetById(id);
        }

        throw new RuntimeException("Invalid role");
    }

    // =========================
    // 🐾 Delete Pet (Owner Only)
    // =========================
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('OWNER')")
    public void deletePet(@PathVariable Long id,
                          Authentication authentication) {

        if (authentication == null) {
            throw new RuntimeException("Unauthorized");
        }

        String email = authentication.getName();

        petService.deletePet(id, email);
    }
}