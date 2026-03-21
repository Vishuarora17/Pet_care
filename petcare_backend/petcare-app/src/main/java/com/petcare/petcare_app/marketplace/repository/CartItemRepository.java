package com.petcare.petcare_app.marketplace.repository;



import com.petcare.petcare_app.marketplace.entity.CartItem;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CartItemRepository extends JpaRepository<CartItem, Long> {
}