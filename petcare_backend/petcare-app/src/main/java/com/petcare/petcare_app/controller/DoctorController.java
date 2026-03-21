package com.petcare.petcare_app.controller;

import com.petcare.petcare_app.entity.Role;
import com.petcare.petcare_app.entity.User;
import com.petcare.petcare_app.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/doctor")
@RequiredArgsConstructor
public class DoctorController {

    private final UserRepository userRepository;
    @GetMapping
    public List<User> getAllDoctors() {
        return userRepository.findByRole(Role.DOCTOR);
    }
    @GetMapping("/dashboard")
    public String doctorDashboard(Authentication authentication) {

        String email = authentication.getName();

        User doctor = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Doctor not found"));

        return "Welcome Doctor " + doctor.getName();
    }
}