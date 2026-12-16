package com.example.feedback.dto;

public record AuthResponse(String token, String name, String email, String role) {
}