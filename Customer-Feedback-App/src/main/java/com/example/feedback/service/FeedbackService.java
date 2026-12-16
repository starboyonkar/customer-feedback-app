package com.example.feedback.service;

import com.example.feedback.dto.*;
import com.example.feedback.entity.*;
import com.example.feedback.exception.ResourceNotFoundException;
import com.example.feedback.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;

@Service
@Transactional
public class FeedbackService {
	private final FeedbackRepository feedbacks;
	private final UserRepository users;

	public FeedbackService(FeedbackRepository feedbacks, UserRepository users) {
		this.feedbacks = feedbacks;
		this.users = users;
	}

	public FeedbackResponse createOrUpdateMyFeedback(String email, FeedbackRequest r) {
		AppUser user = users.findByEmail(email).orElseThrow(() -> new ResourceNotFoundException("User not found"));
		Feedback f = feedbacks.findByUserId(user.getId()).orElseGet(() -> {
			Feedback x = new Feedback();
			x.setUser(user);
			x.setCreatedAt(LocalDateTime.now());
			return x;
		});
		f.setMessage(r.message().trim());
		f.setRating(r.rating());
		f.setUpdatedAt(LocalDateTime.now());
		return map(feedbacks.save(f));
	}

	@Transactional(readOnly = true)
	public FeedbackResponse getMyFeedback(String email) {
		AppUser user = users.findByEmail(email).orElseThrow(() -> new ResourceNotFoundException("User not found"));
		return feedbacks.findByUserId(user.getId()).map(this::map)
				.orElseThrow(() -> new ResourceNotFoundException("You have not submitted feedback yet"));
	}

	@Transactional(readOnly = true)
	public List<FeedbackResponse> getAll() {
		return feedbacks.findAll().stream().map(this::map).toList();
	}

	public FeedbackResponse getById(Long id) {
		return map(find(id));
	}

	public FeedbackResponse adminUpdate(Long id, FeedbackRequest r) {
		Feedback f = find(id);
		f.setMessage(r.message().trim());
		f.setRating(r.rating());
		f.setUpdatedAt(LocalDateTime.now());
		return map(feedbacks.save(f));
	}

	public void delete(Long id) {
		feedbacks.delete(find(id));
	}

	private Feedback find(Long id) {
		return feedbacks.findById(id).orElseThrow(() -> new ResourceNotFoundException("Feedback not found: " + id));
	}

	private FeedbackResponse map(Feedback f) {
		return new FeedbackResponse(f.getId(), f.getUser().getId(), f.getUser().getName(), f.getUser().getEmail(),
				f.getMessage(), f.getRating(), f.getCreatedAt(), f.getUpdatedAt());
	}
}