package com.petcare.petcare_app.marketplace.repository;


import com.petcare.petcare_app.marketplace.entity.Order;
import com.petcare.petcare_app.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface OrderRepository extends JpaRepository<Order,Long> {

    List<Order> findByUser(User user);
}