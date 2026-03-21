package com.petcare.petcare_app.marketplace.entity;

import com.fasterxml.jackson.annotation.JsonIgnore; // 👈 Add this import
import jakarta.persistence.*;
import lombok.*;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OrderItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonIgnore // 👈 ADD THIS ANNOTATION HERE to prevent the infinite loop!
    @ManyToOne
    private Order order;

    @ManyToOne
    private Product product;

    private int quantity;

    private double price;
}
