package com.petcare.petcare_app.service;

import com.petcare.petcare_app.dto.JitsiRoomResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import java.util.UUID;

@Service
public class JitsiMeetingService {

    @Value("${jitsi.meet.base-url:https://meet.jit.si}")
    private String jitsiMeetBaseUrl;

    public JitsiRoomResponse createRoom(Long appointmentId) {
        String roomName = buildRoomName(appointmentId);
        return new JitsiRoomResponse(roomName, buildRoomUrl(roomName));
    }

    public String buildJoinUrl(String roomName, String participantName) {
        String safeName = participantName == null ? "" : participantName.trim().replace(" ", "%20");
        return buildRoomUrl(roomName) + "#userInfo.displayName=\"" + safeName + "\"";
    }

    private String buildRoomName(Long appointmentId) {
        return "PetCareAppointment" + appointmentId + UUID.randomUUID().toString().replace("-", "").substring(0, 8);
    }

    private String buildRoomUrl(String roomName) {
        return jitsiMeetBaseUrl.replaceAll("/+$", "") + "/" + roomName;
    }
}
