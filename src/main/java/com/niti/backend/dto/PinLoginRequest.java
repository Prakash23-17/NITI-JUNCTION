
package com.niti.backend.dto;

public class PinLoginRequest {

    private String pin;

    public PinLoginRequest() {
    }

    public PinLoginRequest(String pin) {
        this.pin = pin;
    }

    public String getPin() {
        return pin;
    }

    public void setPin(String pin) {
        this.pin = pin;
    }
}
