package com.petcare.petcare_app.controller;

import com.petcare.petcare_app.entity.User;
import com.petcare.petcare_app.repository.UserRepository;
import com.petcare.petcare_app.util.FileNameUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.util.UUID;

@RestController
@RequestMapping("/api/files")
@RequiredArgsConstructor
public class FileUploadController {

    private final UserRepository userRepository;

    private final String uploadDir = "uploads/";

    // ==========================================
    // ✅ Upload Doctor Certificate
    // ==========================================
    @PostMapping("/upload-certificate/{doctorId}")
    public ResponseEntity<?> uploadCertificate(
            @PathVariable Long doctorId,
            @RequestParam("file") MultipartFile file) throws IOException {

        User doctor = userRepository.findById(doctorId)
                .orElseThrow(() -> new RuntimeException("Doctor not found"));

        if (doctor.getRole().name().equals("DOCTOR") == false) {
            return ResponseEntity.badRequest().body("Only doctors can upload certificate");
        }

        // Create upload folder if not exists
        File directory = new File(uploadDir);
        if (!directory.exists()) {
            directory.mkdirs();
        }

        // Generate unique filename
        String fileName = UUID.randomUUID() + "_" + FileNameUtils.sanitize(file.getOriginalFilename());
        String filePath = uploadDir + fileName;

        File dest = new File(filePath);
        file.transferTo(dest);

        // Save file path in database
        doctor.setCertificatePath(filePath);
        userRepository.save(doctor);

        return ResponseEntity.ok("Certificate uploaded successfully");
    }
}
