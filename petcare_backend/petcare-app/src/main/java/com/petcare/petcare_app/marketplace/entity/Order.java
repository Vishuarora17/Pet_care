package com.petcare.petcare_app.marketplace.entity;


import com.fasterxml.jackson.annotation.JsonIgnore;
import com.petcare.petcare_app.entity.User;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;
import java.util.List;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Table(name="orders")
public class Order {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Inside Order.java
    @JsonIgnore
    @ManyToOne
    @JoinColumn(name = "user_id")
    private User user;



    private double totalPrice;

    private String status;

    private LocalDateTime createdAt;

    private String recipientName;
    private String deliveryPhone;
    private String deliveryAddressLine1;
    private String deliveryAddressLine2;
    private String deliveryCity;
    private String deliveryState;
    private String deliveryPostalCode;

    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL)
    private List<OrderItem> items;
}
