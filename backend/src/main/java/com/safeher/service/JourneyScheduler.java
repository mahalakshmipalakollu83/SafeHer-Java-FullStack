
package com.safeher.service;

import com.safeher.entity.SafeJourney;
import com.safeher.entity.SosAlert;
import com.safeher.repository.SafeJourneyRepository;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class JourneyScheduler {

    private static final Logger logger =
            LoggerFactory.getLogger(JourneyScheduler.class);

    private final SafeJourneyRepository journeyRepository;
    private final JourneyMonitoringService monitoringService;
    private final SosNotificationHandler notificationHandler;

    public JourneyScheduler(
            SafeJourneyRepository journeyRepository,
            JourneyMonitoringService monitoringService,
            SosNotificationHandler notificationHandler) {

        this.journeyRepository = journeyRepository;
        this.monitoringService = monitoringService;
        this.notificationHandler = notificationHandler;
    }

    @Scheduled(fixedDelay = 30000)
    public void monitorJourneys() {

        List<SafeJourney> overdueJourneys =
                journeyRepository
                        .findByStatusAndExpectedArrivalBefore(
                                "ACTIVE",
                                LocalDateTime.now());

        for (SafeJourney journey : overdueJourneys) {

            try {

                SosAlert alert =
                        monitoringService.processOverdueJourney(
                                journey.getJourneyId());

                if (alert != null) {

                    SosAlert updatedAlert =
                            notificationHandler.notifyContacts(alert);

                    monitoringService.updateNotificationStatus(
                            journey.getJourneyId(),
                            updatedAlert.getStatus());

                    logger.info(
                            "Overdue journey processed. Journey ID: {}, Alert status: {}",
                            journey.getJourneyId(),
                            updatedAlert.getStatus());
                }

            } catch (Exception e) {

                logger.error(
                        "Failed to process journey ID: {}",
                        journey.getJourneyId(),
                        e);
            }
        }
    }
}
