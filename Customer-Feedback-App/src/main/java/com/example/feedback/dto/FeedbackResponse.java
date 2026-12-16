package com.example.feedback.dto;

import java.time.LocalDateTime;

public record FeedbackResponse(Long id, Long userId, String userName, String userEmail, String message, Integer rating,
		LocalDateTime createdAt, LocalDateTime updatedAt) {
}