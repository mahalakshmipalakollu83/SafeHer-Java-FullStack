
package com.safeher.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import com.safeher.entity.SosAlert;

@Service
public class EmailNotificationService {

    private final JavaMailSender mailSender;

    @Value("${safeher.mail.enabled:false}")
    private boolean mailEnabled;

    @Value("${spring.mail.username:}")
    private String senderEmail;

    public EmailNotificationService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public String sendSosEmail(
            String recipientEmail,
            String userName,
            SosAlert alert) {

        String location = "GPS location unavailable";

        if (alert.getLatitude() != null
                && alert.getLongitude() != null) {

            location = "https://www.google.com/maps?q="
                    + alert.getLatitude()
                    + ","
                    + alert.getLongitude();
        }

        String body =
                "SAFEHER EMERGENCY ALERT\n\n"
                + "User: " + userName + "\n"
                + "Message: " + alert.getMessage() + "\n"
                + "Location: " + location + "\n"
                + "Time: " + alert.getCreatedAt() + "\n\n"
                + "Please contact the user immediately.\n\n"
                + "Regards,\n"
                + "SafeHer Safety System";

        if (!mailEnabled) {
            return "DEMO";
        }

        try {
            SimpleMailMessage mail = new SimpleMailMessage();

            mail.setFrom(senderEmail);
            mail.setTo(recipientEmail);
            mail.setSubject("URGENT - SafeHer SOS Alert");
            mail.setText(body);

            mailSender.send(mail);

            return "SENT";

        } catch (Exception e) {
            return "FAILED";
        }
    }
}
