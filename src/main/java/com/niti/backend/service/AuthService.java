
package com.niti.backend.service;

import com.niti.backend.dto.PinLoginRequest;
import com.niti.backend.model.SessionDoc;
import com.niti.backend.repository.SessionRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.UUID;

@Service
public class AuthService {

    private final SessionRepository sessionRepository;

    @Value("${app.admin.pin}")
    private String adminPin;

    public AuthService(SessionRepository sessionRepository) {
        this.sessionRepository = sessionRepository;
    }

    public SessionDoc login(PinLoginRequest request) {

        if (request == null || request.getPin() == null) {
            throw new IllegalArgumentException("PIN is required");
        }

        String enteredPin = request.getPin().trim();

        if (adminPin == null || !adminPin.trim().equals(enteredPin)) {
            throw new IllegalArgumentException("Invalid Admin PIN");
        }

        LocalDateTime now = LocalDateTime.now();

        SessionDoc session = new SessionDoc(
                UUID.randomUUID().toString(),
                "ADMIN",
                now,
                now.plusHours(12)
        );

        return sessionRepository.save(session);
    }

    public boolean isValidSession(String sessionId) {

        if (sessionId == null || sessionId.isBlank()) {
            return false;
        }

        return sessionRepository.findBySessionId(sessionId)
                .filter(session -> session.getExpiresAt() != null)
                .filter(session -> session.getExpiresAt()
                        .isAfter(LocalDateTime.now()))
                .isPresent();
    }

    public void logout(String sessionId) {

        if (sessionId != null && !sessionId.isBlank()) {
            sessionRepository.deleteBySessionId(sessionId);
        }
    }
}
