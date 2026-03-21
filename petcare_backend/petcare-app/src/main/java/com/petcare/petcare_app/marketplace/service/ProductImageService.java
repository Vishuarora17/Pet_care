package com.petcare.petcare_app.marketplace.service;

import com.petcare.petcare_app.util.FileNameUtils;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.*;

@Service
public class ProductImageService {

    private final String uploadDir = "uploads/products/";

    public String uploadProductImage(MultipartFile file) throws IOException {

        // create folder if it doesn't exist
        Path uploadPath = Paths.get(uploadDir);

        if (!Files.exists(uploadPath)) {
            Files.createDirectories(uploadPath);
        }

        String fileName = System.currentTimeMillis() + "_" +
                FileNameUtils.sanitize(file.getOriginalFilename());

        Path filePath = uploadPath.resolve(fileName);

        Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

        return "/uploads/products/" + fileName;
    }
}
