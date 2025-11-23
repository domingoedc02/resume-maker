package com.resumemaker.service;

import com.resumemaker.dto.user.ChangePasswordRequest;
import com.resumemaker.dto.user.UpdateProfileRequest;
import com.resumemaker.dto.user.UserResponse;
import com.resumemaker.entity.User;
import com.resumemaker.exception.BadRequestException;
import com.resumemaker.exception.ResourceNotFoundException;
import com.resumemaker.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.upload.dir}")
    private String uploadDir;

    public User getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));
    }

    public UserResponse getCurrentUserResponse() {
        return UserResponse.fromEntity(getCurrentUser());
    }

    @Transactional
    public UserResponse updateProfile(UpdateProfileRequest request) {
        User user = getCurrentUser();

        user.setFirstName(request.getFirstName());
        user.setLastName(request.getLastName());
        user.setJobTitle(request.getJobTitle());

        user = userRepository.save(user);
        log.info("Profile updated for user: {}", user.getEmail());

        return UserResponse.fromEntity(user);
    }

    @Transactional
    public void changePassword(ChangePasswordRequest request) {
        User user = getCurrentUser();

        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPassword())) {
            throw new BadRequestException("Current password is incorrect");
        }

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);

        log.info("Password changed for user: {}", user.getEmail());
    }

    @Transactional
    public UserResponse uploadProfilePicture(MultipartFile file) throws IOException {
        User user = getCurrentUser();

        // Validate file
        if (file.isEmpty()) {
            throw new BadRequestException("Please select a file to upload");
        }

        String contentType = file.getContentType();
        if (contentType == null || !contentType.startsWith("image/")) {
            throw new BadRequestException("Only image files are allowed");
        }

        if (file.getSize() > 5 * 1024 * 1024) { // 5MB limit
            throw new BadRequestException("File size must be less than 5MB");
        }

        // Create upload directory if not exists
        Path uploadPath = Paths.get(uploadDir, "avatars");
        if (!Files.exists(uploadPath)) {
            Files.createDirectories(uploadPath);
        }

        // Delete old profile picture if exists
        if (user.getProfilePicture() != null) {
            Path oldFile = Paths.get(uploadDir, user.getProfilePicture());
            Files.deleteIfExists(oldFile);
        }

        // Generate unique filename
        String originalFilename = file.getOriginalFilename();
        String extension = originalFilename != null && originalFilename.contains(".")
                ? originalFilename.substring(originalFilename.lastIndexOf("."))
                : ".jpg";
        String newFilename = UUID.randomUUID().toString() + extension;

        // Save file
        Path filePath = uploadPath.resolve(newFilename);
        Files.copy(file.getInputStream(), filePath);

        // Update user
        String relativePath = "avatars/" + newFilename;
        user.setProfilePicture(relativePath);
        user = userRepository.save(user);

        log.info("Profile picture uploaded for user: {}", user.getEmail());

        return UserResponse.fromEntity(user);
    }

    @Transactional
    public void completeOnboarding() {
        User user = getCurrentUser();
        user.setOnboardingCompleted(true);
        userRepository.save(user);
        log.info("Onboarding completed for user: {}", user.getEmail());
    }

    @Transactional
    public void deleteAccount() {
        User user = getCurrentUser();

        // Delete profile picture if exists
        if (user.getProfilePicture() != null) {
            try {
                Path filePath = Paths.get(uploadDir, user.getProfilePicture());
                Files.deleteIfExists(filePath);
            } catch (IOException e) {
                log.warn("Failed to delete profile picture for user: {}", user.getEmail());
            }
        }

        userRepository.delete(user);
        log.info("Account deleted for user: {}", user.getEmail());
    }
}
