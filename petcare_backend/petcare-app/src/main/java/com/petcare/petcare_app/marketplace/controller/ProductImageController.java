package com.petcare.petcare_app.marketplace.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

import com.petcare.petcare_app.marketplace.service.ProductImageService;

@RestController
@RequestMapping("/api/admin/products")
@RequiredArgsConstructor
@CrossOrigin
public class ProductImageController {

    private final ProductImageService imageService;

    @PostMapping("/upload-image")
    public String uploadImage(@RequestParam("file") MultipartFile file) throws IOException {
        return imageService.uploadProductImage(file);
    }
}