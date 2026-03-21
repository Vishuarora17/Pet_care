package com.petcare.petcare_app.controller;

import com.petcare.petcare_app.entity.MedicalDocument;
import com.petcare.petcare_app.entity.Pet;
import com.petcare.petcare_app.repository.MedicalDocumentRepository;
import com.petcare.petcare_app.repository.PetRepository;
import com.petcare.petcare_app.util.FileNameUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/medical-documents")
@RequiredArgsConstructor
public class MedicalDocumentController {

    private final MedicalDocumentRepository repository;
    private final PetRepository petRepository;

    @Value("${file.upload-dir}")
    private String uploadDir;

    // ✅ Upload Medical Document
    @PostMapping("/{petId}")
    public MedicalDocument uploadDocument(
            @PathVariable Long petId,
            @RequestParam("file") MultipartFile file,
            @RequestParam("description") String description) throws IOException {

        Pet pet = petRepository.findById(petId)
                .orElseThrow(() -> new RuntimeException("Pet not found"));

        // Ensure upload directory exists
        Path uploadPath = Paths.get(uploadDir);
        if (!Files.exists(uploadPath)) {
            Files.createDirectories(uploadPath);
        }

        // Create unique filename
        String fileName = System.currentTimeMillis() + "_" +
                FileNameUtils.sanitize(file.getOriginalFilename());
        Path filePath = uploadPath.resolve(fileName);

        // Save file
        Files.write(filePath, file.getBytes());

        // Save metadata in DB
        MedicalDocument doc = new MedicalDocument();
        doc.setFileName(fileName);
        doc.setFilePath(filePath.toString());
        doc.setDescription(description);
        doc.setUploadedAt(LocalDateTime.now());
        doc.setUploadedByRole("USER"); // You can improve later with logged-in role
        doc.setPet(pet);

        return repository.save(doc);
    }

    // ✅ Get all documents of a pet
    @GetMapping("/pet/{petId}")
    public List<MedicalDocument> getDocuments(@PathVariable Long petId) {
        return repository.findByPetId(petId);
    }

    // ✅ Download document
    @GetMapping("/download/{id}")
    public ResponseEntity<Resource> downloadFile(@PathVariable Long id) throws IOException {

        MedicalDocument doc = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("File not found"));

        Path path = Paths.get(doc.getFilePath());
        Resource resource = new UrlResource(path.toUri());

        if (!resource.exists()) {
            throw new RuntimeException("File not found on server");
        }

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"" + doc.getFileName() + "\"")
                .body(resource);
    }

    // ✅ Delete document
    @DeleteMapping("/{id}")
    public String deleteDocument(@PathVariable Long id) throws IOException {

        MedicalDocument doc = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("File not found"));

        // Delete file from folder
        Path path = Paths.get(doc.getFilePath());
        Files.deleteIfExists(path);

        // Delete record from DB
        repository.deleteById(id);

        return "Document deleted successfully";
    }
}
