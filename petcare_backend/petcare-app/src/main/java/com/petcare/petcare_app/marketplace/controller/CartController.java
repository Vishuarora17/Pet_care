package com.petcare.petcare_app.marketplace.controller;

import com.petcare.petcare_app.entity.User;
import com.petcare.petcare_app.marketplace.entity.Cart;
import com.petcare.petcare_app.marketplace.service.CartService;
import com.petcare.petcare_app.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/cart")
@RequiredArgsConstructor
public class CartController {

    private final CartService cartService;
    private final UserRepository userRepository;

    @GetMapping
    public Cart getCart(Authentication authentication) {
        User user = getAuthenticatedUser(authentication);
        return cartService.getCart(user);
    }

    @PostMapping("/add")
    public Cart addToCart(
            @RequestParam Long productId,
            @RequestParam int quantity,
            Authentication authentication
    ) {
        User user = getAuthenticatedUser(authentication);
        return cartService.addToCart(user, productId, quantity);
    }

    @DeleteMapping("/item/{id}")
    public Cart removeFromCart(@PathVariable Long id, Authentication authentication) {
        User user = getAuthenticatedUser(authentication);
        return cartService.removeFromCart(user, id);
    }

    private User getAuthenticatedUser(Authentication authentication) {
        if (authentication == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }

        return userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));
    }
}
