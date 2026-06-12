package com.learningtracker.learningtracker.controller;

import com.learningtracker.learningtracker.model.User;
import com.learningtracker.learningtracker.repository.UserRepository;
import com.learningtracker.learningtracker.security.JwtUtil;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/auth")
@CrossOrigin(origins = "http://localhost:3000", methods = {RequestMethod.GET, RequestMethod.POST, RequestMethod.PUT, RequestMethod.DELETE, RequestMethod.OPTIONS})
public class AuthController {

    private final UserRepository userRepository;
    private final JwtUtil jwtUtil;
    private final PasswordEncoder passwordEncoder;

    public AuthController(UserRepository userRepository, JwtUtil jwtUtil, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.jwtUtil = jwtUtil;
        this.passwordEncoder = passwordEncoder;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody User user) {
        if (userRepository.findByEmail(user.getEmail()).isPresent()) {
            return ResponseEntity.badRequest().body("Email already exists!");
        }
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        userRepository.save(user);
        return ResponseEntity.ok("User registered successfully!");
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody User user) {
        Optional<User> existing = userRepository.findByEmail(user.getEmail());
        if (existing.isEmpty()) {
            return ResponseEntity.badRequest().body("User not found!");
        }
        if (!passwordEncoder.matches(user.getPassword(), existing.get().getPassword())) {
            return ResponseEntity.badRequest().body("Wrong password!");
        }
        User dbUser = existing.get();
        String token = jwtUtil.generateToken(dbUser.getEmail(), dbUser.getName());
        return ResponseEntity.ok(Map.of(
            "token", token,
            "user", Map.of(
                "name", dbUser.getName(),
                "email", dbUser.getEmail(),
                "points", dbUser.getPoints(),
                "streak", dbUser.getStreak(),
                "rank", dbUser.getRank()
            )
        ));
    }

    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser(@RequestHeader("Authorization") String token) {
        // Simple helper to get latest user stats
        String email = jwtUtil.extractEmail(token.substring(7));
        User user = userRepository.findByEmail(email).get();
        return ResponseEntity.ok(Map.of(
            "name", user.getName(),
            "points", user.getPoints(),
            "streak", user.getStreak(),
            "rank", user.getRank()
        ));
    }
}
