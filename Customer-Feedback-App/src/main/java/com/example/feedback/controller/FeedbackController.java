package com.example.feedback.controller;

import com.example.feedback.dto.*;
import com.example.feedback.service.FeedbackService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class FeedbackController {
	private final FeedbackService service;

	public FeedbackController(FeedbackService service) {
		this.service = service;
	}

	@GetMapping("/feedback/me")
	@PreAuthorize("hasRole('USER')")
	public FeedbackResponse myFeedback(Authentication auth) {
		return service.getMyFeedback(auth.getName());
	}

	@PostMapping("/feedback/me")
	@PreAuthorize("hasRole('USER')")
	@ResponseStatus(HttpStatus.CREATED)
	public FeedbackResponse saveMyFeedback(Authentication auth, @Valid @RequestBody FeedbackRequest r) {
		return service.createOrUpdateMyFeedback(auth.getName(), r);
	}

	@GetMapping("/admin/feedback")
	@PreAuthorize("hasRole('ADMIN')")
	public List<FeedbackResponse> all() {
		return service.getAll();
	}

	@GetMapping("/admin/feedback/{id}")
	@PreAuthorize("hasRole('ADMIN')")
	public FeedbackResponse get(@PathVariable Long id) {
		return service.getById(id);
	}

	@PutMapping("/admin/feedback/{id}")
	@PreAuthorize("hasRole('ADMIN')")
	public FeedbackResponse update(@PathVariable Long id, @Valid @RequestBody FeedbackRequest r) {
		return service.adminUpdate(id, r);
	}

	@DeleteMapping("/admin/feedback/{id}")
	@PreAuthorize("hasRole('ADMIN')")
	public Map<String, String> delete(@PathVariable Long id) {
		service.delete(id);
		return Map.of("message", "Feedback deleted successfully");
	}
}