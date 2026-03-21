package com.petcare.petcare_app.repository;

import com.petcare.petcare_app.entity.*;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PetRepository extends JpaRepository<Pet, Long> {

    List<Pet> findByOwner(User owner);

    // 🔐 Secure methods
    List<Pet> findByOwnerEmail(String email);

    Optional<Pet> findByIdAndOwnerEmail(Long id, String email);
}