package com.petcare.petcare_app.service;

import com.petcare.petcare_app.entity.Pet;
import com.petcare.petcare_app.entity.User;
import com.petcare.petcare_app.repository.AppointmentRepository;
import com.petcare.petcare_app.repository.PetRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
public class PetService {

    private final PetRepository petRepository;
    private final AppointmentRepository appointmentRepository;

    // =========================
    // 🐾 Add Pet (Owner Only)
    // =========================
    public Pet addPet(Pet pet, User owner) {
        pet.setOwner(owner);
        return petRepository.save(pet);
    }

    // =========================
    // 🐾 Get Pets by Owner Entity
    // =========================
    public List<Pet> getPetsByOwner(User owner) {
        return petRepository.findByOwner(owner);
    }

    // =========================
    // 🐾 Get Pets by Owner Email
    // =========================
    public List<Pet> getPetsByOwnerEmail(String email) {
        return petRepository.findByOwnerEmail(email);
    }

    // =========================
    // 🔐 Get Pet By ID (Owner Checked)
    // =========================
    public Pet getPetByIdAndOwner(Long id, String email) {
        return petRepository.findByIdAndOwnerEmail(id, email)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.FORBIDDEN,
                                "You do not own this pet"
                        )
                );
    }

    // =========================
    // 🔐 Get Pet By ID (Doctor Allowed)
    // =========================
    public Pet getPetById(Long id) {
        return petRepository.findById(id)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Pet not found"
                        )
                );
    }

    // =========================
    // 👨‍⚕️ Get Pets For Doctor (From Appointments)
    // =========================
    public List<Pet> getPetsForDoctor(String doctorEmail) {
        return appointmentRepository
                .findDistinctPetsByDoctorEmail(doctorEmail);
    }

    // =========================
    // 🔐 Secure Delete (Owner Only)
    // =========================
    public void deletePet(Long id, String email) {

        Pet pet = getPetByIdAndOwner(id, email);

        petRepository.delete(pet);
    }

    // =========================
    // 🛠 Admin (Optional Future Use)
    // =========================
    public List<Pet> getAllPets() {
        return petRepository.findAll();
    }
}