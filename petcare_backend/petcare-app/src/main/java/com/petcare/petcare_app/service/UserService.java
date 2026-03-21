package com.petcare.petcare_app.service;

import com.petcare.petcare_app.entity.Role;
import com.petcare.petcare_app.entity.User;
import com.petcare.petcare_app.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public User register(User user) {

        // Encrypt password
        user.setPassword(passwordEncoder.encode(user.getPassword()));

        // If role not provided, default to OWNER
        if (user.getRole() == null) {
            user.setRole(Role.OWNER);
        }

        return userRepository.save(user);
    }
}
