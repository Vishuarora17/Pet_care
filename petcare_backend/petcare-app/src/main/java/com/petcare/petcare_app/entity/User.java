package com.petcare.petcare_app.entity;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import lombok.*;
import java.util.List;
import com.fasterxml.jackson.annotation.JsonIgnore;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "users")
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;

    @Column(unique = true)
    private String email;

    @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
    private String password;

    private String phoneNumber;
    private String addressLine1;
    private String addressLine2;
    private String city;
    private String state;
    private String postalCode;
    private String clinicAddressLine1;
    private String clinicAddressLine2;
    private String clinicCity;
    private String clinicState;
    private String clinicPostalCode;

    @Enumerated(EnumType.STRING)
    private Role role;

    // 🔥 Doctor approval (wrapper type)
    @Column(nullable = false)
    private Boolean approved = false;

    // 🔥 Certificate file path
    private String certificatePath;

    // Owner → Pets
    @OneToMany(mappedBy = "owner", cascade = CascadeType.ALL)
    private List<Pet> pets;

    // Doctor → Prescriptions
    @OneToMany(mappedBy = "doctor")
    @JsonIgnore
    private List<Prescription> prescriptions;
}
