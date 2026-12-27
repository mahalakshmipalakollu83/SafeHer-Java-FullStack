
package com.safeher.service;

import com.safeher.entity.SafeJourney;
import com.safeher.entity.SosAlert;
import com.safeher.entity.User;

import com.safeher.repository.SafeJourneyRepository;
import com.safeher.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
public class JourneyMonitoringService {

    private final SafeJourneyRepository journeyRepository;
    private final UserRepository userRepository;
    private final SosAlertService sosAlertService;

    public JourneyMonitoringService(
            SafeJourneyRepository journeyRepository,
            UserRepository userRepository,
            SosAlertService sosAlertService) {

        this.journeyRepository = journeyRepository;
        this.userRepository = userRepository;
        this.sosAlertService = sosAlertService;
    }

    @Transactional
    public SosAlert processOverdueJourney(Long journeyId) {

        SafeJourney journey = journeyRepository
                .findByIdForUpdate(journeyId)
                .orElse(null);

        if (journey == null ||
                !"ACTIVE".equals(journey.getStatus()) ||
                journey.getExpectedArrival()
                        .isAfter(LocalDateTime.now())) {

            return null;
        }

        User user = userRepository
                .findById(journey.getUserId())
                .orElseThrow();

        journey.setStatus("OVERDUE");

        String message =
                "SafeHer automatic safety alert: "
                + "Expected arrival time has passed. "
                + "Destination: "
                + journey.getDestination()
                + ". Please check on the user.";

        SosAlert alert = sosAlertService.createAlert(
                user.getEmail(),
                null,
                null,
                message);

        journeyRepository.save(journey);

        return alert;
    }

    @Transactional
    public void updateNotificationStatus(
            Long journeyId, String alertStatus) {

        journeyRepository.findByIdForUpdate(journeyId)
                .ifPresent(journey -> {

                    journey.setAlertSent(
                            "SENT".equals(alertStatus));

                    journeyRepository.save(journey);
                });
    }
}
