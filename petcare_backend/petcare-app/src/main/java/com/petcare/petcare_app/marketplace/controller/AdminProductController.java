package com.petcare.petcare_app.marketplace.controller;

import com.petcare.petcare_app.marketplace.dto.ProductRequest;
import com.petcare.petcare_app.marketplace.dto.ProductResponse;
import com.petcare.petcare_app.marketplace.service.ProductService;

import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/products")
@RequiredArgsConstructor
@CrossOrigin
public class AdminProductController {

    private final ProductService productService;

    // Add Product
    @PostMapping
    public ProductResponse addProduct(@RequestBody ProductRequest request) {
        return productService.addProduct(request);
    }

    // Delete Product
    @DeleteMapping("/{id}")
    public void deleteProduct(@PathVariable Long id) {
        productService.deleteProduct(id);
    }
}