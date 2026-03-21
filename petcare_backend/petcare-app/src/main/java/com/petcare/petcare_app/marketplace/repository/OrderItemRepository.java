package com.petcare.petcare_app.marketplace.repository;

import com.petcare.petcare_app.marketplace.entity.OrderItem;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OrderItemRepository extends JpaRepository<OrderItem,Long> {
}