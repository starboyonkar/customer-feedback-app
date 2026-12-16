package com.example.feedback.dto;

import jakarta.validation.constraints.*;

public record FeedbackRequest(@NotBlank @Size(max = 1200) String message, @NotNull @Min(1) @Max(5) Integer rating) {
}