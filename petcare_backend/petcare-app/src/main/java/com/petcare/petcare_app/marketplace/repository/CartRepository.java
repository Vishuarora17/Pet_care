package com.petcare.petcare_app.marketplace.repository;

import com.petcare.petcare_app.marketplace.entity.Cart;
import com.petcare.petcare_app.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface CartRepository extends JpaRepository<Cart, Long> {

    Optional<Cart> findByUser(User user);
}