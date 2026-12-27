
package com.safeher.service;

import com.safeher.entity.User;
import com.safeher.entity.SosAlert;
import com.safeher.entity.EmergencyContact;
import com.safeher.repository.UserRepository;
import com.safeher.repository.SosAlertRepository;
import com.safeher.repository.EmergencyContactRepository;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class SosNotificationHandler {

    private final UserRepository userRepository;
    private final SosAlertRepository sosAlertRepository;
    private final EmergencyContactRepository contactRepository;
    private final EmailNotificationService emailService;

    public SosNotificationHandler(
            UserRepository userRepository,
            SosAlertRepository sosAlertRepository,
            EmergencyContactRepository contactRepository,
            EmailNotificationService emailService) {

        this.userRepository = userRepository;
        this.sosAlertRepository = sosAlertRepository;
        this.contactRepository = contactRepository;
        this.emailService = emailService;
    }

    public SosAlert notifyContacts(SosAlert alert) {

        User user = userRepository
                .findById(alert.getUserId())
                .orElseThrow();

        List<EmergencyContact> contacts =
                contactRepository.findByUserId(
                        alert.getUserId());

        if (contacts.isEmpty()) {
            alert.setStatus("NO_CONTACTS");
            return sosAlertRepository.save(alert);
        }

        int sent = 0;
        int failed = 0;
        int demo = 0;

        for (EmergencyContact contact : contacts) {

            String result = emailService.sendSosEmail(
                    contact.getEmail(),
                    user.getFullName(),
                    alert);

            switch (result) {
                case "SENT" -> sent++;
                case "DEMO" -> demo++;
                default -> failed++;
            }
        }

        if (demo == contacts.size()) {
            alert.setStatus("DEMO");
        } else if (sent == contacts.size()) {
            alert.setStatus("SENT");
        } else if (sent > 0) {
            alert.setStatus("PARTIAL");
        } else {
            alert.setStatus("FAILED");
        }

        return sosAlertRepository.save(alert);
    }
}
