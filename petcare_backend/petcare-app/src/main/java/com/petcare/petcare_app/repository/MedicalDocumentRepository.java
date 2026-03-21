package com.petcare.petcare_app.repository;


import com.petcare.petcare_app.entity.MedicalDocument;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MedicalDocumentRepository extends JpaRepository<MedicalDocument, Long> {
    List<MedicalDocument> findByPetId(Long petId);
}
