
package com.niti.backend.controller;

import com.niti.backend.dto.PinLoginRequest;
import com.niti.backend.model.AuthMe;
import com.niti.backend.model.SessionDoc;
import com.niti.backend.service.AuthService;

import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private static final String COOKIE_NAME = "nj_session";

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(
            @RequestBody PinLoginRequest request,
            HttpServletResponse response) {

        try {
            SessionDoc session = authService.login(request);

            Cookie cookie = new Cookie(
                    COOKIE_NAME,
                    session.getSessionId()
            );

            cookie.setHttpOnly(true);
            cookie.setPath("/");
            cookie.setMaxAge(12 * 60 * 60);
            cookie.setSecure(false);

            response.addCookie(cookie);

            return ResponseEntity.ok(
                    new AuthMe(true, "ADMIN", "Login successful")
            );

        } catch (IllegalArgumentException e) {

            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(new AuthMe(false, null, e.getMessage()));

        } catch (Exception e) {

            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new AuthMe(false, null, "Login service error"));
        }
    }

    @GetMapping("/me")
    public ResponseEntity<AuthMe> me(HttpServletRequest request) {

        String sessionId = getSessionId(request);

        if (authService.isValidSession(sessionId)) {
            return ResponseEntity.ok(
                    new AuthMe(true, "ADMIN", "Authenticated")
            );
        }

        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(new AuthMe(false, null, "Not authenticated"));
    }

    @PostMapping("/logout")
    public ResponseEntity<AuthMe> logout(
            HttpServletRequest request,
            HttpServletResponse response) {

        String sessionId = getSessionId(request);

        authService.logout(sessionId);

        Cookie cookie = new Cookie(COOKIE_NAME, "");
        cookie.setHttpOnly(true);
        cookie.setPath("/");
        cookie.setMaxAge(0);
        cookie.setSecure(false);

        response.addCookie(cookie);

        return ResponseEntity.ok(
                new AuthMe(false, null, "Logout successful")
        );
    }

    private String getSessionId(HttpServletRequest request) {

        Cookie[] cookies = request.getCookies();

        if (cookies != null) {
            for (Cookie cookie : cookies) {
                if (COOKIE_NAME.equals(cookie.getName())) {
                    return cookie.getValue();
                }
            }
        }

        return null;
    }
}
