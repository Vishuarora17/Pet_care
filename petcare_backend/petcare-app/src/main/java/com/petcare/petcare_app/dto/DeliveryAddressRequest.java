package com.petcare.petcare_app.dto;

import lombok.Data;

@Data
public class DeliveryAddressRequest {
    private String recipientName;
    private String phoneNumber;
    private String addressLine1;
    private String addressLine2;
    private String city;
    private String state;
    private String postalCode;
}
