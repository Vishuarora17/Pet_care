package com.petcare.petcare_app.marketplace.mapper;

import com.petcare.petcare_app.marketplace.dto.ProductRequest;
import com.petcare.petcare_app.marketplace.dto.ProductResponse;
import com.petcare.petcare_app.marketplace.entity.Product;

public class ProductMapper {

    public static Product toEntity(ProductRequest request) {
        return Product.builder()
                .name(request.getName())
                .description(request.getDescription())
                .price(request.getPrice())
                .stock(request.getStock())
                .imageUrl(request.getImageUrl())
                .build();
    }

    public static ProductResponse toResponse(Product product) {
        return ProductResponse.builder()
                .id(product.getId())
                .name(product.getName())
                .description(product.getDescription())
                .price(product.getPrice())
                .stock(product.getStock())
                .category(product.getCategory().getName()) // return category name
                .imageUrl(product.getImageUrl())
                .build();
    }
}