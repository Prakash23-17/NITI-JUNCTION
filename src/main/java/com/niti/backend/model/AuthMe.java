package com.niti.backend.model;


public class AuthMe {

    private boolean authenticated;
    private String role;
    private String message;

    public AuthMe() {
    }

    public AuthMe(boolean authenticated, String role, String message) {
        this.authenticated = authenticated;
        this.role = role;
        this.message = message;
    }

    public boolean isAuthenticated() {
        return authenticated;
    }

    public void setAuthenticated(boolean authenticated) {
        this.authenticated = authenticated;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }
}

