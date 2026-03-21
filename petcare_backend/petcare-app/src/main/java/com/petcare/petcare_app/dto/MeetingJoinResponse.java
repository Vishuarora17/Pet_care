package com.petcare.petcare_app.dto;

public record MeetingJoinResponse(
        String roomName,
        String roomUrl,
        String joinUrl
) {
}
