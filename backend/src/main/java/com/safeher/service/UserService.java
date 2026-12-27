package com.safeher.service;

import com.safeher.entity.User;
import com.safeher.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.Locale;
import java.nio.charset.StandardCharsets;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository,
                       PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public User registerUser(String fullName,
                             String email,
                             String phoneNumber,
                             String password) {

        if (fullName == null || fullName.isBlank()
                || email == null || email.isBlank()
                || phoneNumber == null || phoneNumber.isBlank()
                || password == null || password.length() < 12
                || password.getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new IllegalArgumentException(
                "Invalid registration details");
        }

        email = email.trim().toLowerCase(Locale.ROOT);

        if (userRepository.existsByEmail(email)) {
            throw new IllegalArgumentException(
                "Email is already registered");
        }

        User user = new User();

        user.setFullName(fullName.trim());
        user.setEmail(email);
        user.setPhoneNumber(phoneNumber.trim());
        user.setPasswordHash(passwordEncoder.encode(password));

        return userRepository.save(user);
    }
}