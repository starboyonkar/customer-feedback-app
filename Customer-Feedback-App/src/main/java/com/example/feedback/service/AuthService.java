package com.example.feedback.service;

import com.example.feedback.dto.*;
import com.example.feedback.entity.*;
import com.example.feedback.repository.UserRepository;
import com.example.feedback.security.JwtService;
import org.springframework.security.authentication.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {
	private final UserRepository users;
	private final PasswordEncoder encoder;
	private final AuthenticationManager authenticationManager;
	private final JwtService jwt;

	public AuthService(UserRepository users, PasswordEncoder encoder, AuthenticationManager am, JwtService jwt) {
		this.users = users;
		this.encoder = encoder;
		this.authenticationManager = am;
		this.jwt = jwt;
	}

	public AuthResponse register(RegisterRequest r) {
		if (users.existsByEmail(r.email().toLowerCase()))
			throw new IllegalArgumentException("Email is already registered");
		AppUser u = new AppUser();
		u.setName(r.name().trim());
		u.setEmail(r.email().toLowerCase().trim());
		u.setPassword(encoder.encode(r.password()));
		u.setRole(Role.USER);
		users.save(u);
		return response(u);
	}

	public AuthResponse login(LoginRequest r) {
		authenticationManager
				.authenticate(new UsernamePasswordAuthenticationToken(r.email().toLowerCase().trim(), r.password()));
		return response(users.findByEmail(r.email().toLowerCase().trim()).orElseThrow());
	}

	private AuthResponse response(AppUser u) {
		return new AuthResponse(jwt.generateToken(u.getEmail(), u.getRole().name()), u.getName(), u.getEmail(),
				u.getRole().name());
	}
}