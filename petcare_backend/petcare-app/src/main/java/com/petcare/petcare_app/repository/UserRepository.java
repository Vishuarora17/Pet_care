package com.petcare.petcare_app.repository;

import com.petcare.petcare_app.entity.User;
import com.petcare.petcare_app.entity.Role;
import java.util.Optional;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    List<User> findByRole(Role role);

    List<User> findByRoleAndApproved(Role role, boolean approved);// ✅ ADD THIS
}