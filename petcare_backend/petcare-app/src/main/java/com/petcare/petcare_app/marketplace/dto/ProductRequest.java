package com.petcare.petcare_app.marketplace.dto;

import lombok.Data;

@Data
public class ProductRequest {

    private String name;
    private String description;
    private double price;
    private int stock;
    private Long categoryId;
    private String imageUrl;
}