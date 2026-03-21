package com.petcare.petcare_app.config;

import com.petcare.petcare_app.entity.Role;
import com.petcare.petcare_app.entity.User;
import com.petcare.petcare_app.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${admin.default-password:admin123}")
    private String adminPassword;

    @Override
    public void run(String... args) {

        if (userRepository.findByEmail("admin@petcare.com").isEmpty()) {

            User admin = new User();
            admin.setName("System Admin");
            admin.setEmail("admin@petcare.com");
            admin.setPassword(passwordEncoder.encode(adminPassword));
            admin.setRole(Role.ADMIN);
            admin.setApproved(true);

            userRepository.save(admin);

            System.out.println("✅ Admin created successfully");
        }
    }
}
