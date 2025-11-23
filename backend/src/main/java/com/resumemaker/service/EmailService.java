package com.resumemaker.service;

import com.resumemaker.entity.User;
import jakarta.annotation.PostConstruct;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.retry.annotation.Backoff;
import org.springframework.retry.annotation.Recover;
import org.springframework.retry.annotation.Retryable;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${app.mail.from}")
    private String fromEmail;

    @Value("${app.frontend.url}")
    private String frontendUrl;

    @Value("${app.name}")
    private String appName;

    @Value("${spring.mail.host:}")
    private String mailHost;

    @PostConstruct
    public void validateMailConfiguration() {
        if (mailHost == null || mailHost.isBlank()) {
            log.warn("Mail host is not configured. Email sending will fail.");
        } else {
            log.info("Email service initialized with host: {}", mailHost);
        }
    }

    @Async("emailTaskExecutor")
    public void sendVerificationEmail(User user, String token) {
        String verificationLink = frontendUrl + "/verify-email?token=" + token;
        String subject = "Verify your email - " + appName;
        String content = buildVerificationEmailContent(user.getFirstName(), verificationLink);

        log.info("Attempting to send verification email to: {}", user.getEmail());
        sendEmailWithRetry(user.getEmail(), subject, content, "verification");
    }

    @Async("emailTaskExecutor")
    public void sendPasswordResetEmail(User user, String token) {
        String resetLink = frontendUrl + "/reset-password?token=" + token;
        String subject = "Reset your password - " + appName;
        String content = buildPasswordResetEmailContent(user.getFirstName(), resetLink);

        log.info("Attempting to send password reset email to: {}", user.getEmail());
        sendEmailWithRetry(user.getEmail(), subject, content, "password-reset");
    }

    @Async("emailTaskExecutor")
    public void sendWelcomeEmail(User user) {
        String subject = "Welcome to " + appName + "!";
        String content = buildWelcomeEmailContent(user.getFirstName());

        log.info("Attempting to send welcome email to: {}", user.getEmail());
        sendEmailWithRetry(user.getEmail(), subject, content, "welcome");
    }

    @Retryable(
        retryFor = { MailException.class, MessagingException.class },
        maxAttempts = 3,
        backoff = @Backoff(delay = 2000, multiplier = 2)
    )
    public void sendEmailWithRetry(String to, String subject, String content, String emailType) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(fromEmail);
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(content, true);

            mailSender.send(message);
            log.info("Email [{}] sent successfully to: {}", emailType, to);
        } catch (MessagingException e) {
            log.warn("Failed to send {} email to: {}. Retrying...", emailType, to);
            throw new RuntimeException("Email sending failed", e);
        }
    }

    @Recover
    public void recoverFromEmailFailure(RuntimeException e, String to, String subject, String content, String emailType) {
        log.error("All retry attempts exhausted. Failed to send {} email to: {}. Error: {}",
                  emailType, to, e.getMessage());
        // Here you could add logic to store failed emails in a database for later retry
        // or send an alert to administrators
    }

    private String buildVerificationEmailContent(String firstName, String verificationLink) {
        return """
                <!DOCTYPE html>
                <html>
                <head>
                    <style>
                        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; }
                        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                        .header { background: linear-gradient(135deg, #1a365d 0%%, #2d4a7c 100%%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
                        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
                        .button { display: inline-block; background: #1a365d; color: white; padding: 14px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
                        .button:hover { background: #2d4a7c; }
                        .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
                    </style>
                </head>
                <body>
                    <div class="container">
                        <div class="header">
                            <h1>%s</h1>
                        </div>
                        <div class="content">
                            <h2>Hello %s,</h2>
                            <p>Thank you for registering with %s! Please verify your email address by clicking the button below:</p>
                            <p style="text-align: center;">
                                <a href="%s" class="button" style="color: white;">Verify Email</a>
                            </p>
                            <p>If the button doesn't work, copy and paste this link into your browser:</p>
                            <p style="word-break: break-all; color: #1a365d;">%s</p>
                            <p>This link will expire in 24 hours.</p>
                            <p>If you didn't create an account, you can safely ignore this email.</p>
                        </div>
                        <div class="footer">
                            <p>&copy; 2024 %s. All rights reserved.</p>
                        </div>
                    </div>
                </body>
                </html>
                """.formatted(appName, firstName, appName, verificationLink, verificationLink, appName);
    }

    private String buildPasswordResetEmailContent(String firstName, String resetLink) {
        return """
                <!DOCTYPE html>
                <html>
                <head>
                    <style>
                        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; }
                        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                        .header { background: linear-gradient(135deg, #1a365d 0%%, #2d4a7c 100%%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
                        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
                        .button { display: inline-block; background: #1a365d; color: white; padding: 14px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
                        .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
                    </style>
                </head>
                <body>
                    <div class="container">
                        <div class="header">
                            <h1>%s</h1>
                        </div>
                        <div class="content">
                            <h2>Hello %s,</h2>
                            <p>We received a request to reset your password. Click the button below to create a new password:</p>
                            <p style="text-align: center;">
                                <a href="%s" class="button" style="color: white;">Reset Password</a>
                            </p>
                            <p>If the button doesn't work, copy and paste this link into your browser:</p>
                            <p style="word-break: break-all; color: #1a365d;">%s</p>
                            <p>This link will expire in 1 hour.</p>
                            <p>If you didn't request a password reset, you can safely ignore this email.</p>
                        </div>
                        <div class="footer">
                            <p>&copy; 2024 %s. All rights reserved.</p>
                        </div>
                    </div>
                </body>
                </html>
                """.formatted(appName, firstName, resetLink, resetLink, appName);
    }

    private String buildWelcomeEmailContent(String firstName) {
        return """
                <!DOCTYPE html>
                <html>
                <head>
                    <style>
                        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; }
                        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                        .header { background: linear-gradient(135deg, #1a365d 0%%, #2d4a7c 100%%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
                        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
                        .button { display: inline-block; background: #1a365d; color: white; padding: 14px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
                        .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
                        .feature { margin: 15px 0; padding: 10px; background: white; border-radius: 5px; }
                    </style>
                </head>
                <body>
                    <div class="container">
                        <div class="header">
                            <h1>Welcome to %s!</h1>
                        </div>
                        <div class="content">
                            <h2>Hello %s,</h2>
                            <p>Your email has been verified and your account is now active. Welcome to %s!</p>
                            <p>Here's what you can do:</p>
                            <div class="feature">Create professional resumes with our beautiful templates</div>
                            <div class="feature">Export to PDF or DOCX format</div>
                            <div class="feature">Share your resume with a custom link</div>
                            <div class="feature">Track and manage multiple resume versions</div>
                            <p style="text-align: center;">
                                <a href="%s/dashboard" class="button" style="color: white;">Get Started</a>
                            </p>
                        </div>
                        <div class="footer">
                            <p>&copy; 2024 %s. All rights reserved.</p>
                        </div>
                    </div>
                </body>
                </html>
                """.formatted(appName, firstName, appName, frontendUrl, appName);
    }
}
