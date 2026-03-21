package com.petcare.petcare_app.marketplace.controller;

import com.petcare.petcare_app.dto.DeliveryAddressRequest;
import com.petcare.petcare_app.entity.User;
import com.petcare.petcare_app.marketplace.entity.Order;
import com.petcare.petcare_app.marketplace.service.OrderService;
import com.petcare.petcare_app.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;
    private final UserRepository userRepository;

    @PostMapping("/checkout")
    public Order checkout(
            Authentication authentication,
            @RequestBody(required = false) DeliveryAddressRequest request
    ) {
        User user = getAuthenticatedUser(authentication);
        return orderService.checkout(user, request);
    }

    @GetMapping("/delivery-address")
    public DeliveryAddressRequest getSavedDeliveryAddress(Authentication authentication) {
        User user = getAuthenticatedUser(authentication);
        return orderService.getSavedDeliveryAddress(user);
    }

    @GetMapping
    public List<Order> getOrders(Authentication authentication) {
        User user = getAuthenticatedUser(authentication);
        return orderService.getUserOrders(user);
    }

    @GetMapping("/all")
    @PreAuthorize("hasRole('ADMIN')")
    public List<Order> getAllOrders() {
        return orderService.getAllOrders();
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public Order updateOrderStatus(@PathVariable Long id, @RequestParam String status) {
        return orderService.updateOrderStatus(id, status);
    }

    private User getAuthenticatedUser(Authentication authentication) {
        if (authentication == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }

        return userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));
    }
}
