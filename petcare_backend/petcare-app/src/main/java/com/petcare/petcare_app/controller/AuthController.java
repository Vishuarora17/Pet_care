package com.petcare.petcare_app.controller;

import com.petcare.petcare_app.dto.LoginRequest;
import com.petcare.petcare_app.dto.LoginResponse;
import com.petcare.petcare_app.entity.Role;
import com.petcare.petcare_app.entity.User;
import com.petcare.petcare_app.repository.UserRepository;
import com.petcare.petcare_app.security.JwtService;
import com.petcare.petcare_app.util.FileNameUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;

    // =====================================
    // ✅ REGISTER OWNER
    // =====================================
    @PostMapping("/register")
    public ResponseEntity<?> registerOwner(@RequestBody User request) {

        if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("Email already exists");
        }

        User user = new User();
        user.setName(request.getName());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(Role.OWNER);

        // Owners are auto-approved
        user.setApproved(true);

        userRepository.save(user);

        return ResponseEntity.ok("Owner registered successfully");
    }

    // =====================================
    // ✅ REGISTER DOCTOR
    // =====================================
    @PostMapping("/register/doctor")
    public ResponseEntity<?> registerDoctor(
            @RequestParam String name,
            @RequestParam String email,
            @RequestParam String password,
            @RequestParam String clinicAddressLine1,
            @RequestParam(required = false) String clinicAddressLine2,
            @RequestParam String clinicCity,
            @RequestParam String clinicState,
            @RequestParam String clinicPostalCode,
            @RequestParam("certificate") MultipartFile certificate
    ) {

        try {

            if (userRepository.findByEmail(email).isPresent()) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body("Email already exists");
            }

            String uploadDir = "uploads/certificates/";
            String fileName = System.currentTimeMillis() + "_" +
                    FileNameUtils.sanitize(certificate.getOriginalFilename());

            Path filePath = Paths.get(uploadDir, fileName);
            Files.createDirectories(filePath.getParent());

            Files.write(filePath, certificate.getBytes());

            User user = new User();
            user.setName(name);
            user.setEmail(email);
            user.setPassword(passwordEncoder.encode(password));
            user.setRole(Role.DOCTOR);
            user.setClinicAddressLine1(clinicAddressLine1);
            user.setClinicAddressLine2(clinicAddressLine2);
            user.setClinicCity(clinicCity);
            user.setClinicState(clinicState);
            user.setClinicPostalCode(clinicPostalCode);

            // Doctor must be approved by admin
            user.setApproved(false);

            // save certificate path
            user.setCertificatePath(fileName);

            userRepository.save(user);

            return ResponseEntity.ok("Doctor registered. Waiting for admin approval.");

        } catch (IllegalArgumentException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, e.getMessage(), e);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Certificate upload failed");
        }
    }
    // =====================================
    // ✅ LOGIN
    // =====================================
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {

        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getEmail(),
                        request.getPassword()
                )
        );

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found"));

        // 🔥 Block doctor login if not approved
        if (user.getRole() == Role.DOCTOR && !Boolean.TRUE.equals(user.getApproved())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Doctor account is pending admin approval.");
        }

        String token = jwtService.generateToken(user);

        LoginResponse response = new LoginResponse(
                token,
                user.getId(),
                user.getName(),
                user.getRole().name()
        );

        return ResponseEntity.ok(response);
    }
}
